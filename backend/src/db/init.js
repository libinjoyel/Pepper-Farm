import db from '../config/database.js';

export async function initDb() {
  console.log('Initializing Pepper Farm database schema on Neon PostgreSQL...');

  await db.exec(`
    -- USERS TABLE
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'CUSTOMER' CHECK(role IN ('CUSTOMER', 'ADMIN')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

    -- CATEGORIES TABLE
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL
    );

    -- PRODUCTS TABLE
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      variety TEXT NOT NULL,
      image_url TEXT NOT NULL,
      price_per_kg DOUBLE PRECISION NOT NULL CHECK(price_per_kg > 0),
      stock_grams INTEGER NOT NULL CHECK(stock_grams >= 0),
      min_order_grams INTEGER NOT NULL DEFAULT 100 CHECK(min_order_grams > 0),
      selling_mode TEXT NOT NULL DEFAULT 'CUSTOM_WEIGHT' CHECK(selling_mode IN ('CUSTOM_WEIGHT', 'PACKET')),
      packet_weight_grams INTEGER,
      packet_price DOUBLE PRECISION,
      is_available INTEGER NOT NULL DEFAULT 1 CHECK(is_available IN (0, 1)),
      is_deleted INTEGER NOT NULL DEFAULT 0 CHECK(is_deleted IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Idempotent migrations for existing products tables
    ALTER TABLE products ADD COLUMN IF NOT EXISTS selling_mode TEXT NOT NULL DEFAULT 'CUSTOM_WEIGHT';
    ALTER TABLE products ADD COLUMN IF NOT EXISTS packet_weight_grams INTEGER;
    ALTER TABLE products ADD COLUMN IF NOT EXISTS packet_price DOUBLE PRECISION;

    CREATE INDEX IF NOT EXISTS idx_products_available ON products(is_available, is_deleted);
    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);

    -- ORDERS TABLE
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
      items_total DOUBLE PRECISION NOT NULL CHECK(items_total >= 0),
      delivery_fee DOUBLE PRECISION NOT NULL DEFAULT 0.0 CHECK(delivery_fee >= 0),
      grand_total DOUBLE PRECISION NOT NULL CHECK(grand_total >= 0),
      recipient_name TEXT NOT NULL,
      recipient_phone TEXT NOT NULL,
      shipping_address_line1 TEXT NOT NULL,
      shipping_address_line2 TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      order_notes TEXT,
      payment_method TEXT NOT NULL DEFAULT 'COD',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

    -- ORDER ITEMS TABLE
    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      product_name_snapshot TEXT NOT NULL,
      price_per_kg_snapshot DOUBLE PRECISION NOT NULL CHECK(price_per_kg_snapshot > 0),
      quantity_grams INTEGER NOT NULL CHECK(quantity_grams > 0),
      item_subtotal DOUBLE PRECISION NOT NULL CHECK(item_subtotal >= 0),
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);

    -- CONTACT INQUIRIES TABLE
    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW' CHECK(status IN ('NEW', 'READ', 'REPLIED', 'ARCHIVED')),
      admin_notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_contact_inquiries_status ON contact_inquiries(status);
    CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created ON contact_inquiries(created_at DESC);

    -- SETTINGS TABLE (Key-Value Dynamic Configuration)
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  console.log('Neon PostgreSQL database schema initialized successfully.');
}

// Direct execution support
if (process.argv[1]?.endsWith('init.js')) {
  initDb()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Schema initialization failed:', err);
      process.exit(1);
    });
}
