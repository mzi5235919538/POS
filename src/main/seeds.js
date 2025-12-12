const { getDatabase } = require('./database');
const crypto = require('crypto');

/**
 * Seed database with sample data
 * Use this for development and testing
 */
const seedDatabase = async () => {
  try {
    const db = getDatabase();

    // Check if data already exists
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
    if (userCount.count > 0) {
      console.log('Database already seeded with data');
      return;
    }

    console.log('Seeding database with sample data...');

    // ============================================
    // Seed Categories
    // ============================================
    const categories = [
      { name: 'Electronics', description: 'Electronic devices and gadgets' },
      { name: 'Clothing', description: 'Apparel and fashion items' },
      { name: 'Food & Beverages', description: 'Food and drink products' },
      { name: 'Home & Garden', description: 'Home and garden supplies' },
      { name: 'Sports & Outdoors', description: 'Sports and outdoor equipment' },
      { name: 'Books & Media', description: 'Books, DVDs, and media' },
    ];

    const categoryStmt = db.prepare(`
      INSERT INTO categories (name, description)
      VALUES (?, ?)
    `);

    const categoryMap = {};
    categories.forEach((cat) => {
      const result = categoryStmt.run(cat.name, cat.description);
      categoryMap[cat.name] = result.lastInsertRowid;
    });

    console.log(`✓ Created ${categories.length} categories`);

    // ============================================
    // Seed Suppliers
    // ============================================
    const suppliers = [
      {
        name: 'Tech Wholesale Ltd',
        contact_person: 'John Smith',
        email: 'info@techwholesale.com',
        phone: '555-0101',
        address: '123 Tech Street',
        city: 'San Francisco',
        state: 'CA',
        postal_code: '94102',
        country: 'USA',
      },
      {
        name: 'Fashion Distribution Co',
        contact_person: 'Sarah Johnson',
        email: 'sales@fashiondist.com',
        phone: '555-0102',
        address: '456 Fashion Ave',
        city: 'New York',
        state: 'NY',
        postal_code: '10001',
        country: 'USA',
      },
      {
        name: 'Global Food Imports',
        contact_person: 'Maria Garcia',
        email: 'orders@globalfood.com',
        phone: '555-0103',
        address: '789 Import Lane',
        city: 'Chicago',
        state: 'IL',
        postal_code: '60601',
        country: 'USA',
      },
      {
        name: 'Home Essentials Inc',
        contact_person: 'Robert Brown',
        email: 'wholesale@homeess.com',
        phone: '555-0104',
        address: '321 Home Way',
        city: 'Austin',
        state: 'TX',
        postal_code: '78701',
        country: 'USA',
      },
    ];

    const supplierStmt = db.prepare(`
      INSERT INTO suppliers (name, contact_person, email, phone, address, city, state, postal_code, country)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const supplierMap = {};
    suppliers.forEach((sup) => {
      const result = supplierStmt.run(
        sup.name,
        sup.contact_person,
        sup.email,
        sup.phone,
        sup.address,
        sup.city,
        sup.state,
        sup.postal_code,
        sup.country
      );
      supplierMap[sup.name] = result.lastInsertRowid;
    });

    console.log(`✓ Created ${suppliers.length} suppliers`);

    // ============================================
    // Seed Products
    // ============================================
    const products = [
      {
        name: 'Wireless Headphones',
        sku: 'PROD-001',
        barcode: '1234567890001',
        category: 'Electronics',
        supplier: 'Tech Wholesale Ltd',
        price: 79.99,
        cost: 40,
        quantity: 50,
        description: 'High-quality wireless Bluetooth headphones',
      },
      {
        name: 'USB-C Cable',
        sku: 'PROD-002',
        barcode: '1234567890002',
        category: 'Electronics',
        supplier: 'Tech Wholesale Ltd',
        price: 14.99,
        cost: 5,
        quantity: 200,
        description: '2m USB-C charging and data cable',
      },
      {
        name: 'Laptop Stand',
        sku: 'PROD-003',
        barcode: '1234567890003',
        category: 'Electronics',
        supplier: 'Tech Wholesale Ltd',
        price: 39.99,
        cost: 15,
        quantity: 35,
        description: 'Adjustable aluminum laptop stand',
      },
      {
        name: 'Cotton T-Shirt',
        sku: 'PROD-004',
        barcode: '1234567890004',
        category: 'Clothing',
        supplier: 'Fashion Distribution Co',
        price: 29.99,
        cost: 10,
        quantity: 120,
        description: '100% organic cotton t-shirt',
      },
      {
        name: 'Denim Jeans',
        sku: 'PROD-005',
        barcode: '1234567890005',
        category: 'Clothing',
        supplier: 'Fashion Distribution Co',
        price: 59.99,
        cost: 20,
        quantity: 80,
        description: 'Classic blue denim jeans',
      },
      {
        name: 'Coffee Beans (1kg)',
        sku: 'PROD-006',
        barcode: '1234567890006',
        category: 'Food & Beverages',
        supplier: 'Global Food Imports',
        price: 24.99,
        cost: 8,
        quantity: 150,
        description: 'Premium arabica coffee beans',
      },
      {
        name: 'Organic Tea Set',
        sku: 'PROD-007',
        barcode: '1234567890007',
        category: 'Food & Beverages',
        supplier: 'Global Food Imports',
        price: 34.99,
        cost: 12,
        quantity: 75,
        description: 'Assorted organic tea collection',
      },
      {
        name: 'Garden Tool Set',
        sku: 'PROD-008',
        barcode: '1234567890008',
        category: 'Home & Garden',
        supplier: 'Home Essentials Inc',
        price: 49.99,
        cost: 18,
        quantity: 40,
        description: '5-piece garden tool set with case',
      },
      {
        name: 'Yoga Mat',
        sku: 'PROD-009',
        barcode: '1234567890009',
        category: 'Sports & Outdoors',
        supplier: 'Home Essentials Inc',
        price: 34.99,
        cost: 12,
        quantity: 60,
        description: 'Non-slip yoga mat with carrying strap',
      },
      {
        name: 'Running Shoes',
        sku: 'PROD-010',
        barcode: '1234567890010',
        category: 'Sports & Outdoors',
        supplier: 'Fashion Distribution Co',
        price: 129.99,
        cost: 45,
        quantity: 45,
        description: 'Professional running shoes',
      },
    ];

    const productStmt = db.prepare(`
      INSERT INTO products (name, sku, barcode, category_id, supplier_id, price, cost, quantity, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    products.forEach((prod) => {
      productStmt.run(
        prod.name,
        prod.sku,
        prod.barcode,
        categoryMap[prod.category],
        supplierMap[prod.supplier],
        prod.price,
        prod.cost,
        prod.quantity,
        prod.description
      );
    });

    console.log(`✓ Created ${products.length} products`);

    // ============================================
    // Seed Users
    // ============================================
    const users = [
      {
        username: 'admin',
        password: 'admin123',
        full_name: 'Administrator',
        email: 'admin@pos.local',
        role: 'admin',
      },
      {
        username: 'manager',
        password: 'manager123',
        full_name: 'Store Manager',
        email: 'manager@pos.local',
        role: 'manager',
      },
      {
        username: 'cashier1',
        password: 'cashier123',
        full_name: 'John Cashier',
        email: 'cashier1@pos.local',
        role: 'cashier',
      },
      {
        username: 'cashier2',
        password: 'cashier123',
        full_name: 'Jane Cashier',
        email: 'cashier2@pos.local',
        role: 'cashier',
      },
    ];

    const userStmt = db.prepare(`
      INSERT INTO users (username, password_hash, full_name, email, role)
      VALUES (?, ?, ?, ?, ?)
    `);

    const userMap = {};
    users.forEach((user) => {
      // Hash password (simple hash for demo - use bcrypt in production)
      const hash = crypto.createHash('sha256').update(user.password).digest('hex');
      const result = userStmt.run(user.username, hash, user.full_name, user.email, user.role);
      userMap[user.username] = result.lastInsertRowid;
    });

    console.log(`✓ Created ${users.length} users`);

    // ============================================
    // Seed Customers
    // ============================================
    const customers = [
      {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        phone: '555-1001',
        address: '123 Main St',
        city: 'Springfield',
        loyalty_points: 500,
      },
      {
        name: 'Bob Smith',
        email: 'bob@example.com',
        phone: '555-1002',
        address: '456 Oak Ave',
        city: 'Springfield',
        loyalty_points: 750,
      },
      {
        name: 'Carol Williams',
        email: 'carol@example.com',
        phone: '555-1003',
        address: '789 Pine Rd',
        city: 'Springfield',
        loyalty_points: 1200,
      },
      {
        name: 'David Brown',
        email: 'david@example.com',
        phone: '555-1004',
        address: '321 Elm St',
        city: 'Springfield',
        loyalty_points: 300,
      },
      {
        name: 'Emma Davis',
        email: 'emma@example.com',
        phone: '555-1005',
        address: '654 Maple Ln',
        city: 'Springfield',
        loyalty_points: 2000,
      },
    ];

    const customerStmt = db.prepare(`
      INSERT INTO customers (name, email, phone, address, city, loyalty_points)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const customerMap = {};
    customers.forEach((cust) => {
      const result = customerStmt.run(
        cust.name,
        cust.email,
        cust.phone,
        cust.address,
        cust.city,
        cust.loyalty_points
      );
      customerMap[cust.name] = result.lastInsertRowid;
    });

    console.log(`✓ Created ${customers.length} customers`);

    // ============================================
    // Seed Sample Sales
    // ============================================
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const sales = [
      {
        customer: 'Alice Johnson',
        user: 'cashier1',
        items: [
          { sku: 'PROD-001', quantity: 1, unitPrice: 79.99 },
          { sku: 'PROD-002', quantity: 2, unitPrice: 14.99 },
        ],
        date: yesterday,
      },
      {
        customer: 'Bob Smith',
        user: 'cashier2',
        items: [
          { sku: 'PROD-004', quantity: 2, unitPrice: 29.99 },
          { sku: 'PROD-005', quantity: 1, unitPrice: 59.99 },
        ],
        date: yesterday,
      },
      {
        customer: null,
        user: 'cashier1',
        items: [
          { sku: 'PROD-006', quantity: 1, unitPrice: 24.99 },
          { sku: 'PROD-007', quantity: 1, unitPrice: 34.99 },
        ],
        date: now,
      },
    ];

    const saleStmt = db.prepare(`
      INSERT INTO sales (sale_number, customer_id, user_id, subtotal, tax, discount, total_amount, payment_method, sale_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const saleItemStmt = db.prepare(`
      INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal, tax_amount, line_total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    let saleCount = 0;
    sales.forEach((sale, index) => {
      const customerId = sale.customer ? customerMap[sale.customer] : null;
      const userId = userMap[sale.user];
      const saleNumber = `SALE-${Date.now()}-${index}`;

      // Calculate totals
      let subtotal = 0;
      sale.items.forEach((item) => {
        subtotal += item.quantity * item.unitPrice;
      });

      const tax = subtotal * 0.08; // 8% tax
      const totalAmount = subtotal + tax;

      const saleResult = saleStmt.run(
        saleNumber,
        customerId,
        userId,
        subtotal,
        tax,
        0, // discount
        totalAmount,
        'cash',
        sale.date.toISOString()
      );

      const saleId = saleResult.lastInsertRowid;

      // Get product IDs
      const productMap = {};
      products.forEach((prod) => {
        const prodResult = db
          .prepare('SELECT id FROM products WHERE sku = ?')
          .get(prod.sku);
        if (prodResult) {
          productMap[prod.sku] = prodResult.id;
        }
      });

      // Add sale items
      sale.items.forEach((item) => {
        const productId = productMap[item.sku];
        const itemSubtotal = item.quantity * item.unitPrice;
        const itemTax = itemSubtotal * 0.08;
        const itemTotal = itemSubtotal + itemTax;

        saleItemStmt.run(
          saleId,
          productId,
          item.quantity,
          item.unitPrice,
          itemSubtotal,
          itemTax,
          itemTotal
        );
      });

      saleCount++;
    });

    console.log(`✓ Created ${saleCount} sample sales`);

    console.log('✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

/**
 * Clear all data from database (use with caution!)
 */
const clearDatabase = () => {
  try {
    const db = getDatabase();

    console.warn('⚠️  Clearing all data from database...');

    // Disable foreign key checks temporarily
    db.pragma('foreign_keys = OFF');

    const tables = [
      'payment_transactions',
      'customer_discounts',
      'inventory_transactions',
      'sale_items',
      'sales',
      'users',
      'customers',
      'products',
      'suppliers',
      'categories',
    ];

    tables.forEach((table) => {
      db.exec(`DELETE FROM ${table}`);
      // Reset auto-increment
      db.exec(`DELETE FROM sqlite_sequence WHERE name='${table}'`);
    });

    // Re-enable foreign key checks
    db.pragma('foreign_keys = ON');

    console.log('✓ Database cleared');
  } catch (error) {
    console.error('Error clearing database:', error);
    throw error;
  }
};

/**
 * Get database statistics
 */
const getDatabaseStats = () => {
  try {
    const db = getDatabase();

    const stats = {
      categories: db.prepare('SELECT COUNT(*) as count FROM categories').get().count,
      suppliers: db.prepare('SELECT COUNT(*) as count FROM suppliers').get().count,
      products: db.prepare('SELECT COUNT(*) as count FROM products').get().count,
      customers: db.prepare('SELECT COUNT(*) as count FROM customers').get().count,
      users: db.prepare('SELECT COUNT(*) as count FROM users').get().count,
      sales: db.prepare('SELECT COUNT(*) as count FROM sales').get().count,
      sale_items: db.prepare('SELECT COUNT(*) as count FROM sale_items').get().count,
      total_revenue: db
        .prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM sales')
        .get().total,
      total_inventory_value: db
        .prepare('SELECT COALESCE(SUM(quantity * price), 0) as total FROM products')
        .get().total,
    };

    return stats;
  } catch (error) {
    console.error('Error getting database stats:', error);
    throw error;
  }
};

module.exports = {
  seedDatabase,
  clearDatabase,
  getDatabaseStats,
};
