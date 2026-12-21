const express = require("express");
const os = require("os");
const { pool, waitForDb } = require("./src/db");
const { FREE_DELIVERY_OVER, DELIVERY_FEE, deliveryFee, validateOrder } = require("./src/order");

const app = express();
const PORT = process.env.PORT || 3000;

// Tables the read-only database viewer is allowed to show
const VIEWABLE_TABLES = ["categories", "menu_items", "customers", "orders", "order_items"];

app.use(express.json());

// Health check used by the AWS Load Balancer target group
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", host: os.hostname() });
  } catch (err) {
    res.status(500).json({ status: "db_error" });
  }
});

app.get("/api/info", (req, res) =>
  res.json({ host: os.hostname(), freeDeliveryOver: FREE_DELIVERY_OVER, deliveryFee: DELIVERY_FEE })
);

app.get("/api/menu", async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT m.id, m.name, m.description, m.price, c.name AS category,
             m.image, m.rating::float AS rating, m.prep_time
      FROM menu_items m JOIN categories c ON c.id = m.category_id
      WHERE m.is_available
      ORDER BY m.id`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Body: { customer, phone, address, items: [{ id, qty }, ...] }
app.post("/api/orders", async (req, res) => {
  const customer = (req.body.customer || "").trim();
  const phone = (req.body.phone || "").trim();
  const address = (req.body.address || "").trim();
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const problem = validateOrder({ customer, phone, address, items });
  if (problem) return res.status(400).json({ error: problem });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let subtotal = 0;
    const lines = [];
    for (const it of items) {
      const qty = parseInt(it.qty, 10);
      if (!qty || qty < 1 || qty > 50) throw new Error("Invalid quantity.");
      const { rows } = await client.query(
        "SELECT id, price FROM menu_items WHERE id = $1 AND is_available", [it.id]);
      if (!rows.length) throw new Error("A menu item in your cart no longer exists.");
      subtotal += rows[0].price * qty;
      lines.push([rows[0].id, qty, rows[0].price]);
    }
    const fee = deliveryFee(subtotal);

    // One customer row per phone number; refresh name/address on repeat orders
    const cust = await client.query(
      `INSERT INTO customers (name, phone, address) VALUES ($1,$2,$3)
       ON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name, address = EXCLUDED.address
       RETURNING id`,
      [customer, phone, address]
    );
    const order = await client.query(
      `INSERT INTO orders (customer_id, address, subtotal, delivery_fee, total)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [cust.rows[0].id, address, subtotal, fee, subtotal + fee]
    );
    for (const [menuId, qty, price] of lines) {
      await client.query(
        "INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price) VALUES ($1,$2,$3,$4)",
        [order.rows[0].id, menuId, qty, price]
      );
    }
    await client.query("COMMIT");
    res.status(201).json(order.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Latest orders. Status is derived from the order age so the demo looks alive.
app.get("/api/orders", async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT o.id, c.name AS customer_name, o.total, o.delivery_fee, o.created_at,
             EXTRACT(EPOCH FROM (NOW()::timestamp - o.created_at))::int AS age_seconds,
             CASE
               WHEN NOW()::timestamp - o.created_at < INTERVAL '2 minutes' THEN 'Preparing'
               WHEN NOW()::timestamp - o.created_at < INTERVAL '5 minutes' THEN 'On the way'
               ELSE 'Delivered'
             END AS status,
             COALESCE(string_agg(m.name || ' x' || oi.quantity, ', ' ORDER BY oi.id), '') AS summary
      FROM orders o
      JOIN customers c ON c.id = o.customer_id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      LEFT JOIN menu_items m ON m.id = oi.menu_item_id
      GROUP BY o.id, c.name
      ORDER BY o.id DESC
      LIMIT 10`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Read-only database viewer: every table with its columns and rows
app.get("/api/db/tables", async (req, res) => {
  try {
    const out = [];
    for (const name of VIEWABLE_TABLES) {
      const data = await pool.query(`SELECT * FROM ${name} ORDER BY id LIMIT 200`);
      const count = await pool.query(`SELECT COUNT(*)::int AS c FROM ${name}`);
      out.push({
        name,
        count: count.rows[0].c,
        columns: data.fields.map((f) => f.name),
        rows: data.rows,
      });
    }
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

waitForDb().then(() => {
  app.listen(PORT, "0.0.0.0", () => console.log(`FoodHub listening on ${PORT}`));
});
