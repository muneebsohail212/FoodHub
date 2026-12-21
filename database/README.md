# Database (PostgreSQL)

| Table         | Purpose                                   | Key columns |
|---------------|-------------------------------------------|-------------|
| `categories`  | Menu categories                           | id, name |
| `menu_items`  | Dishes                                    | id, category_id → categories, name, price, rating, prep_time, is_available |
| `customers`   | People who ordered (unique by phone)      | id, name, phone, address |
| `orders`      | One row per checkout                      | id, customer_id → customers, subtotal, delivery_fee, total, created_at |
| `order_items` | Dishes inside an order                    | id, order_id → orders, menu_item_id → menu_items, quantity, unit_price |

Relations: categories 1─N menu_items, customers 1─N orders, orders 1─N order_items, menu_items 1─N order_items.

- `init/01_schema.sql` creates the tables, `init/02_seed.sql` inserts sample data.
- Docker runs both files **only when the data volume is empty**. To reset: `docker compose down -v && docker compose up -d --build`.
- Live view in the browser: `/database.html` (read-only, shows every table).
