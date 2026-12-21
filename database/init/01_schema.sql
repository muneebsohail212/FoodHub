-- FoodHub database schema (PostgreSQL 16)
-- Runs automatically the first time the db container starts with an empty volume.

CREATE TABLE categories (
    id    SERIAL PRIMARY KEY,
    name  VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE menu_items (
    id            SERIAL PRIMARY KEY,
    category_id   INTEGER      NOT NULL REFERENCES categories(id),
    name          VARCHAR(120) NOT NULL UNIQUE,
    description   TEXT,
    price         INTEGER      NOT NULL CHECK (price >= 0),
    image         VARCHAR(80),
    rating        NUMERIC(2,1) NOT NULL DEFAULT 4.5 CHECK (rating BETWEEN 0 AND 5),
    prep_time     INTEGER      NOT NULL DEFAULT 20 CHECK (prep_time > 0),
    is_available  BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE customers (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL,
    phone       VARCHAR(30)  NOT NULL UNIQUE,
    address     TEXT         NOT NULL,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
    id            SERIAL PRIMARY KEY,
    customer_id   INTEGER   NOT NULL REFERENCES customers(id),
    address       TEXT      NOT NULL,
    subtotal      INTEGER   NOT NULL CHECK (subtotal >= 0),
    delivery_fee  INTEGER   NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
    total         INTEGER   NOT NULL CHECK (total >= 0),
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
    id            SERIAL PRIMARY KEY,
    order_id      INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id  INTEGER NOT NULL REFERENCES menu_items(id),
    quantity      INTEGER NOT NULL CHECK (quantity > 0),
    unit_price    INTEGER NOT NULL CHECK (unit_price >= 0)   -- price at the time of ordering
);

CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_orders_customer     ON orders(customer_id);
CREATE INDEX idx_orders_created_at   ON orders(created_at DESC);
CREATE INDEX idx_order_items_order   ON order_items(order_id);
