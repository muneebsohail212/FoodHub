const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "db",
  port: parseInt(process.env.DB_PORT || "5432", 10),
  user: process.env.DB_USER || "foodie",
  password: process.env.DB_PASSWORD || "foodpass",
  database: process.env.DB_NAME || "foodhubdb",
});

// Wait until the database container accepts connections (tables come from /database/init)
async function waitForDb(retries = 20) {
  for (let i = 1; i <= retries; i++) {
    try {
      await pool.query("SELECT 1 FROM menu_items LIMIT 1");
      console.log("Database ready");
      return;
    } catch (err) {
      console.log(`DB not ready (attempt ${i}/${retries}): ${err.message}`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  console.error("Could not connect to the database, exiting");
  process.exit(1);
}

module.exports = { pool, waitForDb };
