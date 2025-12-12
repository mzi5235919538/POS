const { getDatabase } = require('../database');

/**
 * Create a new sale with items and payment tracking
 */
const handleCreateSale = async (event, data) => {
  try {
    const db = getDatabase();
    const {
      customerId,
      userId,
      items,
      subtotal,
      taxAmount,
      discountAmount,
      totalAmount,
      paymentMethod,
      paymentStatus = 'completed',
      notes,
    } = data;

    if (!userId) {
      throw new Error('User ID is required for sales');
    }

    if (!items || items.length === 0) {
      throw new Error('Sale must contain at least one item');
    }

    // Generate sale number (SALE-20240101-001 format)
    const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const saleNumber = `SALE-${dateStr}-${Date.now().toString().slice(-4)}`;

    // Start transaction
    const transaction = db.transaction(() => {
      // Insert sale
      const saleStmt = db.prepare(`
        INSERT INTO sales (
          sale_number, customer_id, user_id, subtotal, tax, discount,
          total_amount, payment_method, payment_status, notes, sale_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `);

      const saleResult = saleStmt.run(
        saleNumber,
        customerId || null,
        userId,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        paymentMethod,
        paymentStatus,
        notes
      );

      const saleId = saleResult.lastInsertRowid;

      // Insert sale items
      const itemStmt = db.prepare(`
        INSERT INTO sale_items (
          sale_id, product_id, quantity, unit_price, 
          discount_percent, discount_amount, tax_amount, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const updateProductStmt = db.prepare(`
        UPDATE products SET quantity = quantity - ? WHERE id = ?
      `);

      const inventoryTxnStmt = db.prepare(`
        INSERT INTO inventory_transactions (
          product_id, transaction_type, quantity_change,
          reference_type, reference_id, user_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of items) {
        const lineDiscount = item.discountAmount || 0;
        const lineTax = item.taxAmount || 0;
        const lineTotal = item.lineTotal || item.quantity * item.unitPrice - lineDiscount + lineTax;

        itemStmt.run(
          saleId,
          item.productId,
          item.quantity,
          item.unitPrice,
          item.discountPercent || 0,
          lineDiscount,
          lineTax,
          lineTotal
        );

        // Update product quantity
        updateProductStmt.run(item.quantity, item.productId);

        // Log inventory transaction
        inventoryTxnStmt.run(
          item.productId,
          'sale',
          -item.quantity,
          'sale',
          saleId,
          userId,
          `Sold in transaction ${saleNumber}`
        );
      }

      // Record payment transaction
      const paymentStmt = db.prepare(`
        INSERT INTO payment_transactions (
          sale_id, payment_method, amount, status
        ) VALUES (?, ?, ?, ?)
      `);

      paymentStmt.run(saleId, paymentMethod, totalAmount, paymentStatus);

      // Update customer stats
      if (customerId) {
        const customerStmt = db.prepare(`
          UPDATE customers 
          SET total_purchases = total_purchases + ?,
              loyalty_points = loyalty_points + ?
          WHERE id = ?
        `);

        // Award 1 loyalty point per dollar spent (before tax)
        const loyaltyPoints = Math.floor(subtotal);
        customerStmt.run(totalAmount, loyaltyPoints, customerId);
      }

      return { saleId, saleNumber };
    });

    const { saleId, saleNumber } = transaction();

    return {
      success: true,
      saleId,
      saleNumber,
      message: 'Sale created successfully',
    };
  } catch (error) {
    console.error('Create sale error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get filtered list of sales with details
 */
const handleGetSales = async (event, filter = {}) => {
  try {
    const db = getDatabase();
    let query = `
      SELECT 
        s.*,
        c.name as customer_name,
        c.email as customer_email,
        u.full_name as user_name,
        COUNT(si.id) as item_count,
        SUM(si.quantity) as total_quantity
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN sale_items si ON s.id = si.sale_id
      WHERE 1=1
    `;

    const params = [];

    if (filter?.startDate) {
      query += ` AND DATE(s.sale_date) >= ?`;
      params.push(filter.startDate);
    }

    if (filter?.endDate) {
      query += ` AND DATE(s.sale_date) <= ?`;
      params.push(filter.endDate);
    }

    if (filter?.customerId) {
      query += ` AND s.customer_id = ?`;
      params.push(filter.customerId);
    }

    if (filter?.userId) {
      query += ` AND s.user_id = ?`;
      params.push(filter.userId);
    }

    if (filter?.paymentMethod) {
      query += ` AND s.payment_method = ?`;
      params.push(filter.paymentMethod);
    }

    if (filter?.paymentStatus) {
      query += ` AND s.payment_status = ?`;
      params.push(filter.paymentStatus);
    }

    query += ` GROUP BY s.id ORDER BY s.sale_date DESC LIMIT 100`;

    const stmt = db.prepare(query);
    const sales = stmt.all(...params);

    return { success: true, data: sales };
  } catch (error) {
    console.error('Get sales error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get single sale with all details and items
 */
const handleGetSale = async (event, id) => {
  try {
    const db = getDatabase();

    const sale = db
      .prepare(`
        SELECT 
          s.*,
          c.name as customer_name,
          c.email as customer_email,
          c.phone as customer_phone,
          u.full_name as user_name,
          u.role as user_role
        FROM sales s
        LEFT JOIN customers c ON s.customer_id = c.id
        LEFT JOIN users u ON s.user_id = u.id
        WHERE s.id = ?
      `)
      .get(id);

    if (!sale) {
      return { success: false, error: 'Sale not found' };
    }

    const items = db
      .prepare(`
        SELECT 
          si.*,
          p.name as product_name,
          p.sku,
          p.barcode
        FROM sale_items si
        JOIN products p ON si.product_id = p.id
        WHERE si.sale_id = ?
      `)
      .all(id);

    const payments = db
      .prepare(`
        SELECT * FROM payment_transactions
        WHERE sale_id = ?
        ORDER BY created_at ASC
      `)
      .all(id);

    return {
      success: true,
      data: {
        ...sale,
        items,
        payments,
      },
    };
  } catch (error) {
    console.error('Get sale error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get sales summary and analytics
 */
const handleGetSalesSummary = async (event, filter = {}) => {
  try {
    const db = getDatabase();

    // Default to last 30 days
    const startDate = filter.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];
    const endDate = filter.endDate || new Date().toISOString().split('T')[0];

    const summary = db
      .prepare(`
        SELECT 
          COUNT(*) as total_transactions,
          COUNT(DISTINCT customer_id) as unique_customers,
          COUNT(DISTINCT user_id) as unique_users,
          SUM(total_amount) as total_revenue,
          SUM(tax) as total_tax,
          SUM(discount) as total_discount,
          AVG(total_amount) as avg_transaction,
          MIN(total_amount) as min_transaction,
          MAX(total_amount) as max_transaction
        FROM sales
        WHERE DATE(sale_date) BETWEEN ? AND ?
      `)
      .get(startDate, endDate);

    const byPaymentMethod = db
      .prepare(`
        SELECT 
          payment_method,
          COUNT(*) as count,
          SUM(total_amount) as total
        FROM sales
        WHERE DATE(sale_date) BETWEEN ? AND ?
        GROUP BY payment_method
        ORDER BY total DESC
      `)
      .all(startDate, endDate);

    const topProducts = db
      .prepare(`
        SELECT 
          p.id,
          p.name,
          p.sku,
          COUNT(si.id) as times_sold,
          SUM(si.quantity) as total_quantity,
          SUM(si.line_total) as total_revenue
        FROM sale_items si
        JOIN products p ON si.product_id = p.id
        JOIN sales s ON si.sale_id = s.id
        WHERE DATE(s.sale_date) BETWEEN ? AND ?
        GROUP BY p.id
        ORDER BY total_revenue DESC
        LIMIT 10
      `)
      .all(startDate, endDate);

    const topCustomers = db
      .prepare(`
        SELECT 
          c.id,
          c.name,
          COUNT(s.id) as purchase_count,
          SUM(s.total_amount) as total_spent
        FROM sales s
        JOIN customers c ON s.customer_id = c.id
        WHERE DATE(s.sale_date) BETWEEN ? AND ?
        GROUP BY c.id
        ORDER BY total_spent DESC
        LIMIT 10
      `)
      .all(startDate, endDate);

    return {
      success: true,
      data: {
        summary,
        byPaymentMethod,
        topProducts,
        topCustomers,
        dateRange: { startDate, endDate },
      },
    };
  } catch (error) {
    console.error('Get sales summary error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete sale and reverse inventory
 */
const handleDeleteSale = async (event, saleId) => {
  try {
    const db = getDatabase();

    const transaction = db.transaction(() => {
      // Get sale details
      const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(saleId);

      if (!sale) {
        throw new Error('Sale not found');
      }

      // Get sale items for inventory reversal
      const items = db.prepare('SELECT * FROM sale_items WHERE sale_id = ?').all(saleId);

      // Reverse inventory for each item
      const updateProductStmt = db.prepare(`
        UPDATE products SET quantity = quantity + ? WHERE id = ?
      `);

      const inventoryTxnStmt = db.prepare(`
        INSERT INTO inventory_transactions (
          product_id, transaction_type, quantity_change,
          reference_type, reference_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?)
      `);

      for (const item of items) {
        updateProductStmt.run(item.quantity, item.product_id);

        inventoryTxnStmt.run(
          item.product_id,
          'sale_reversal',
          item.quantity,
          'sale',
          saleId,
          `Sale ${sale.sale_number} deleted/reversed`
        );
      }

      // Reverse customer loyalty points and purchases
      if (sale.customer_id) {
        const customerStmt = db.prepare(`
          UPDATE customers 
          SET total_purchases = total_purchases - ?,
              loyalty_points = MAX(0, loyalty_points - ?)
          WHERE id = ?
        `);

        const loyaltyPoints = Math.floor(sale.subtotal);
        customerStmt.run(sale.total_amount, loyaltyPoints, sale.customer_id);
      }

      // Delete related payment transactions
      db.prepare('DELETE FROM payment_transactions WHERE sale_id = ?').run(saleId);

      // Delete sale items
      db.prepare('DELETE FROM sale_items WHERE sale_id = ?').run(saleId);

      // Delete sale
      db.prepare('DELETE FROM sales WHERE id = ?').run(saleId);

      return { success: true };
    });

    return transaction();
  } catch (error) {
    console.error('Delete sale error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  handleCreateSale,
  handleGetSales,
  handleGetSale,
  handleGetSalesSummary,
  handleDeleteSale,
};
