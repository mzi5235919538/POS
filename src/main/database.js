const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');
const fs = require('fs');

let db = null;

const getDbPath = () => {
  const appPath = app.getPath('userData');
  return path.join(appPath, 'pos-system.db');
};

const initializeDatabase = async () => {
  try {
    const dbPath = getDbPath();
    
    // Create directory if it doesn't exist
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    db = new Database(dbPath);
    
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    
    // Enable WAL mode for better concurrency
    db.pragma('journal_mode = WAL');
    
    // Create tables in correct order (respecting foreign keys)
    createTables();
    
    console.log('Database initialized at:', dbPath);
    return true;
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

const createTables = () => {
  // ============================================
  // 1. CATEGORIES TABLE
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ============================================
  // 2. SUPPLIERS TABLE
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      contact_person TEXT,
      email TEXT,
      phone TEXT,
      address TEXT,
      city TEXT,
      state TEXT,
      postal_code TEXT,
      country TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ============================================
  // 3. PRODUCTS TABLE
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      barcode TEXT UNIQUE,
      description TEXT,
      category_id INTEGER,
      supplier_id INTEGER,
      price REAL NOT NULL CHECK(price >= 0),
      cost REAL CHECK(cost >= 0),
      quantity INTEGER DEFAULT 0,
      reorder_level INTEGER DEFAULT 10,
      image_path TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
    )
  `);

  // ============================================
  // 4. CUSTOMERS TABLE
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT,
      address TEXT,
      city TEXT,
      state TEXT,
      postal_code TEXT,
      country TEXT,
      loyalty_points INTEGER DEFAULT 0,
      total_purchases REAL DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ============================================
  // 5. USERS TABLE (POS Operators)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE,
      role TEXT DEFAULT 'cashier',
      is_active INTEGER DEFAULT 1,
      last_login DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ============================================
  // 6. SALES TABLE
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_number TEXT NOT NULL UNIQUE,
      customer_id INTEGER,
      user_id INTEGER NOT NULL,
      subtotal REAL DEFAULT 0,
      tax REAL DEFAULT 0,
      discount REAL DEFAULT 0,
      total_amount REAL NOT NULL CHECK(total_amount >= 0),
      payment_method TEXT DEFAULT 'cash',
      payment_status TEXT DEFAULT 'completed',
      notes TEXT,
      sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // ============================================
  // 7. SALE_ITEMS TABLE (Line Items)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      unit_price REAL NOT NULL CHECK(unit_price >= 0),
      subtotal REAL NOT NULL CHECK(subtotal >= 0),
      discount_percent REAL DEFAULT 0 CHECK(discount_percent >= 0 AND discount_percent <= 100),
      discount_amount REAL DEFAULT 0,
      tax_amount REAL DEFAULT 0,
      line_total REAL NOT NULL CHECK(line_total >= 0),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  // ============================================
  // 8. INVENTORY_TRANSACTIONS TABLE (Audit Trail)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS inventory_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      transaction_type TEXT NOT NULL,
      quantity_change INTEGER NOT NULL,
      reference_id INTEGER,
      reference_type TEXT,
      notes TEXT,
      user_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // ============================================
  // 9. PAYMENT_TRANSACTIONS TABLE (Payment Details)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS payment_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      amount REAL NOT NULL CHECK(amount >= 0),
      reference_number TEXT,
      status TEXT DEFAULT 'completed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
    )
  `);

  // ============================================
  // 10. CUSTOMER_DISCOUNTS TABLE
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS customer_discounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      discount_type TEXT,
      discount_value REAL,
      is_percentage INTEGER DEFAULT 0,
      valid_from DATETIME,
      valid_until DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    )
  `);

  // ============================================
  // CREATE INDEXES FOR PERFORMANCE
  // ============================================
  
  // Products indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
    CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
    CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_supplier_id ON products(supplier_id);
    CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at);
    CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
  `);

  // Customers indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
    CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
    CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at);
    CREATE INDEX IF NOT EXISTS idx_customers_is_active ON customers(is_active);
  `);

  // Users indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
    CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);
  `);

  // Sales indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_sales_sale_number ON sales(sale_number);
    CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id);
    CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales(user_id);
    CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON sales(sale_date);
    CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at);
    CREATE INDEX IF NOT EXISTS idx_sales_payment_method ON sales(payment_method);
    CREATE INDEX IF NOT EXISTS idx_sales_payment_status ON sales(payment_status);
  `);

  // Sale Items indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
    CREATE INDEX IF NOT EXISTS idx_sale_items_product_id ON sale_items(product_id);
  `);

  // Inventory transactions indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_inventory_transactions_product_id ON inventory_transactions(product_id);
    CREATE INDEX IF NOT EXISTS idx_inventory_transactions_created_at ON inventory_transactions(created_at);
  `);

  // Payment transactions indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_payment_transactions_sale_id ON payment_transactions(sale_id);
    CREATE INDEX IF NOT EXISTS idx_payment_transactions_created_at ON payment_transactions(created_at);
  `);

  // ============================================
  // CREATE VIEWS FOR COMMON QUERIES
  // ============================================
  
  // Detailed sales view
  db.exec(`
    CREATE VIEW IF NOT EXISTS v_sales_details AS
    SELECT 
      s.id,
      s.sale_number,
      s.sale_date,
      s.total_amount,
      s.tax,
      s.discount,
      s.payment_method,
      s.payment_status,
      c.name as customer_name,
      c.email as customer_email,
      u.full_name as user_name,
      COUNT(si.id) as item_count,
      SUM(si.quantity) as total_quantity
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN sale_items si ON s.id = si.sale_id
    GROUP BY s.id
  `);

  // Low stock products view
  db.exec(`
    CREATE VIEW IF NOT EXISTS v_low_stock_products AS
    SELECT 
      p.id,
      p.name,
      p.sku,
      p.quantity,
      p.reorder_level,
      c.name as category,
      s.name as supplier_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN suppliers s ON p.supplier_id = s.id
    WHERE p.quantity <= p.reorder_level
    AND p.is_active = 1
  `);

  // Daily sales summary view
  db.exec(`
    CREATE VIEW IF NOT EXISTS v_daily_sales_summary AS
    SELECT 
      DATE(s.sale_date) as sale_date,
      COUNT(*) as transaction_count,
      SUM(s.total_amount) as daily_revenue,
      SUM(s.tax) as daily_tax,
      SUM(s.discount) as daily_discount,
      AVG(s.total_amount) as avg_transaction,
      COUNT(DISTINCT s.customer_id) as unique_customers
    FROM sales s
    GROUP BY DATE(s.sale_date)
  `);

  // Customer purchase history view
  db.exec(`
    CREATE VIEW IF NOT EXISTS v_customer_purchase_history AS
    SELECT 
      c.id,
      c.name,
      c.email,
      COUNT(s.id) as purchase_count,
      SUM(s.total_amount) as total_spent,
      MAX(s.sale_date) as last_purchase_date,
      AVG(s.total_amount) as avg_purchase
    FROM customers c
    LEFT JOIN sales s ON c.id = s.customer_id
    WHERE c.is_active = 1
    GROUP BY c.id
  `);

  // Product sales analysis view
  db.exec(`
    CREATE VIEW IF NOT EXISTS v_product_sales_analysis AS
    SELECT 
      p.id,
      p.name,
      p.sku,
      c.name as category,
      COUNT(si.id) as times_sold,
      SUM(si.quantity) as total_qty_sold,
      SUM(si.line_total) as total_revenue,
      AVG(si.unit_price) as avg_selling_price,
      p.cost,
      SUM(si.line_total) - (p.cost * SUM(si.quantity)) as gross_profit
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN sale_items si ON p.id = si.product_id
    GROUP BY p.id
  `);
};

const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

// Helper function to get current database version/schema info
const getDatabaseInfo = () => {
  if (!db) {
    return null;
  }
  
  const tableCount = db.prepare(`
    SELECT COUNT(*) as count FROM sqlite_master 
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
  `).get();
  
  const indexCount = db.prepare(`
    SELECT COUNT(*) as count FROM sqlite_master 
    WHERE type='index' AND name NOT LIKE 'sqlite_%'
  `).get();

  return {
    tables: tableCount.count,
    indexes: indexCount.count,
    path: getDbPath(),
  };
};

module.exports = {
  initializeDatabase,
  getDatabase,
  getDbPath,
  getDatabaseInfo,
};
