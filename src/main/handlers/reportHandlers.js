const { getDatabase } = require('../database');

const handleGetSalesReport = async (event, params) => {
  try {
    const db = getDatabase();
    const { startDate, endDate } = params;

    let dateFilter = '';
    const queryParams = [];

    if (startDate && endDate) {
      dateFilter = ` WHERE DATE(s.created_at) BETWEEN ? AND ?`;
      queryParams.push(startDate, endDate);
    }

    // Daily sales summary
    const dailySales = db
      .prepare(`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as transaction_count,
          SUM(total_amount) as total_sales,
          SUM(tax_amount) as total_tax,
          SUM(discount_amount) as total_discount,
          AVG(total_amount) as avg_sale
        FROM sales
        ${dateFilter}
        GROUP BY DATE(created_at)
        ORDER BY date DESC
      `)
      .all(...queryParams);

    // Payment method breakdown
    const paymentMethods = db
      .prepare(`
        SELECT 
          payment_method,
          COUNT(*) as count,
          SUM(total_amount) as total
        FROM sales
        ${dateFilter}
        GROUP BY payment_method
      `)
      .all(...queryParams);

    // Top products
    const topProducts = db
      .prepare(`
        SELECT 
          p.id,
          p.name,
          p.sku,
          SUM(si.quantity) as total_qty,
          SUM(si.line_total) as total_sales
        FROM sale_items si
        JOIN products p ON si.product_id = p.id
        JOIN sales s ON si.sale_id = s.id
        ${dateFilter}
        GROUP BY p.id
        ORDER BY total_qty DESC
        LIMIT 10
      `)
      .all(...queryParams);

    // Summary totals
    const summary = db
      .prepare(`
        SELECT 
          COUNT(*) as total_transactions,
          SUM(total_amount) as total_revenue,
          SUM(tax_amount) as total_tax,
          SUM(discount_amount) as total_discount,
          AVG(total_amount) as avg_transaction
        FROM sales
        ${dateFilter}
      `)
      .get(...queryParams);

    return {
      success: true,
      data: {
        summary,
        dailySales,
        paymentMethods,
        topProducts,
      },
    };
  } catch (error) {
    console.error('Get sales report error:', error);
    return { success: false, error: error.message };
  }
};

const handleGetInventoryReport = async (event) => {
  try {
    const db = getDatabase();

    // Inventory summary
    const summary = db
      .prepare(`
        SELECT 
          COUNT(*) as total_items,
          SUM(quantity) as total_quantity,
          SUM(quantity * cost) as total_cost_value,
          SUM(quantity * price) as total_retail_value
        FROM products
      `)
      .get();

    // Low stock items
    const lowStockItems = db
      .prepare(`
        SELECT 
          id, sku, name, quantity, reorder_level, price, cost
        FROM products
        WHERE quantity <= reorder_level
        ORDER BY quantity ASC
      `)
      .all();

    // Items by category
    const byCategory = db
      .prepare(`
        SELECT 
          category,
          COUNT(*) as item_count,
          SUM(quantity) as total_qty,
          SUM(quantity * cost) as cost_value,
          SUM(quantity * price) as retail_value
        FROM products
        GROUP BY category
        ORDER BY total_qty DESC
      `)
      .all();

    // Stock status
    const outOfStock = db
      .prepare(`
        SELECT COUNT(*) as count FROM products WHERE quantity = 0
      `)
      .get();

    return {
      success: true,
      data: {
        summary,
        lowStockItems,
        byCategory,
        outOfStock,
      },
    };
  } catch (error) {
    console.error('Get inventory report error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  handleGetSalesReport,
  handleGetInventoryReport,
};
