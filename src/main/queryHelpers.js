const { getDatabase } = require('./database');

/**
 * Database Query Helpers
 * Provides common database operations with consistent error handling
 */

/**
 * Execute a SELECT query
 * @param {string} query - SQL query
 * @param {array} params - Query parameters
 * @returns {array} - Query results
 */
const selectAll = (query, params = []) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare(query);
    return stmt.all(...params);
  } catch (error) {
    console.error('Select error:', error);
    throw error;
  }
};

/**
 * Execute a SELECT query returning single row
 * @param {string} query - SQL query
 * @param {array} params - Query parameters
 * @returns {object} - Single row or null
 */
const selectOne = (query, params = []) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare(query);
    return stmt.get(...params);
  } catch (error) {
    console.error('Select error:', error);
    throw error;
  }
};

/**
 * Insert record
 * @param {string} table - Table name
 * @param {object} data - Column-value pairs
 * @returns {object} - { id, lastInsertRowid, changes }
 */
const insert = (table, data) => {
  try {
    const db = getDatabase();
    const columns = Object.keys(data);
    const placeholders = columns.map(() => '?').join(',');
    const values = columns.map((col) => data[col]);

    const query = `INSERT INTO ${table} (${columns.join(',')}) VALUES (${placeholders})`;
    const stmt = db.prepare(query);
    const result = stmt.run(...values);

    return {
      id: result.lastInsertRowid,
      lastInsertRowid: result.lastInsertRowid,
      changes: result.changes,
    };
  } catch (error) {
    console.error('Insert error:', error);
    throw error;
  }
};

/**
 * Update record
 * @param {string} table - Table name
 * @param {object} data - Column-value pairs to update
 * @param {object} where - Where conditions (column-value pairs)
 * @returns {object} - { changes }
 */
const update = (table, data, where) => {
  try {
    const db = getDatabase();
    const setColumns = Object.keys(data).map((col) => `${col} = ?`);
    const whereColumns = Object.keys(where).map((col) => `${col} = ?`);
    const values = [...Object.values(data), ...Object.values(where)];

    const query = `UPDATE ${table} SET ${setColumns.join(',')} WHERE ${whereColumns.join(' AND ')}`;
    const stmt = db.prepare(query);
    const result = stmt.run(...values);

    return { changes: result.changes };
  } catch (error) {
    console.error('Update error:', error);
    throw error;
  }
};

/**
 * Delete record
 * @param {string} table - Table name
 * @param {object} where - Where conditions
 * @returns {object} - { changes }
 */
const deleteRecord = (table, where) => {
  try {
    const db = getDatabase();
    const whereColumns = Object.keys(where).map((col) => `${col} = ?`);
    const values = Object.values(where);

    const query = `DELETE FROM ${table} WHERE ${whereColumns.join(' AND ')}`;
    const stmt = db.prepare(query);
    const result = stmt.run(...values);

    return { changes: result.changes };
  } catch (error) {
    console.error('Delete error:', error);
    throw error;
  }
};

/**
 * Get record by ID
 * @param {string} table - Table name
 * @param {number} id - Record ID
 * @returns {object} - Record or null
 */
const getById = (table, id) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`SELECT * FROM ${table} WHERE id = ?`);
    return stmt.get(id);
  } catch (error) {
    console.error('Get by ID error:', error);
    throw error;
  }
};

/**
 * Get all records from table
 * @param {string} table - Table name
 * @param {object} options - { orderBy, limit, offset }
 * @returns {array} - All records
 */
const getAll = (table, options = {}) => {
  try {
    const db = getDatabase();
    let query = `SELECT * FROM ${table}`;

    if (options.where) {
      const whereColumns = Object.keys(options.where).map((col) => `${col} = ?`);
      const whereValues = Object.values(options.where);
      query += ` WHERE ${whereColumns.join(' AND ')}`;
      return db.prepare(query).all(...whereValues);
    }

    if (options.orderBy) {
      query += ` ORDER BY ${options.orderBy}`;
    }

    if (options.limit) {
      query += ` LIMIT ${options.limit}`;
    }

    if (options.offset) {
      query += ` OFFSET ${options.offset}`;
    }

    const stmt = db.prepare(query);
    return stmt.all();
  } catch (error) {
    console.error('Get all error:', error);
    throw error;
  }
};

/**
 * Count records in table
 * @param {string} table - Table name
 * @param {object} where - Where conditions
 * @returns {number} - Record count
 */
const count = (table, where = {}) => {
  try {
    const db = getDatabase();
    let query = `SELECT COUNT(*) as count FROM ${table}`;

    if (Object.keys(where).length > 0) {
      const whereColumns = Object.keys(where).map((col) => `${col} = ?`);
      const whereValues = Object.values(where);
      query += ` WHERE ${whereColumns.join(' AND ')}`;
      return db.prepare(query).get(...whereValues).count;
    }

    return db.prepare(query).get().count;
  } catch (error) {
    console.error('Count error:', error);
    throw error;
  }
};

/**
 * Transaction support
 * @param {function} callback - Transaction operations
 */
const transaction = (callback) => {
  try {
    const db = getDatabase();
    const result = db.transaction(callback)();
    return result;
  } catch (error) {
    console.error('Transaction error:', error);
    throw error;
  }
};

/**
 * Get products with inventory status
 */
const getProductsWithStatus = (filter = {}) => {
  try {
    const db = getDatabase();
    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        s.name as supplier_name,
        CASE 
          WHEN p.quantity = 0 THEN 'out_of_stock'
          WHEN p.quantity <= p.reorder_level THEN 'low_stock'
          ELSE 'in_stock'
        END as stock_status,
        (p.quantity * p.price) as inventory_value
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE p.is_active = 1
    `;

    const params = [];

    if (filter.category_id) {
      query += ' AND p.category_id = ?';
      params.push(filter.category_id);
    }

    if (filter.search) {
      query += ' AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)';
      const searchTerm = `%${filter.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (filter.stockStatus) {
      if (filter.stockStatus === 'low_stock') {
        query += ' AND p.quantity <= p.reorder_level AND p.quantity > 0';
      } else if (filter.stockStatus === 'out_of_stock') {
        query += ' AND p.quantity = 0';
      }
    }

    if (filter.orderBy) {
      query += ` ORDER BY ${filter.orderBy}`;
    } else {
      query += ' ORDER BY p.name ASC';
    }

    const stmt = db.prepare(query);
    return stmt.all(...params);
  } catch (error) {
    console.error('Get products error:', error);
    throw error;
  }
};

/**
 * Get sales with details
 */
const getSalesWithDetails = (filter = {}) => {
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

    if (filter.startDate) {
      query += ' AND DATE(s.sale_date) >= ?';
      params.push(filter.startDate);
    }

    if (filter.endDate) {
      query += ' AND DATE(s.sale_date) <= ?';
      params.push(filter.endDate);
    }

    if (filter.customer_id) {
      query += ' AND s.customer_id = ?';
      params.push(filter.customer_id);
    }

    if (filter.paymentMethod) {
      query += ' AND s.payment_method = ?';
      params.push(filter.paymentMethod);
    }

    query += ' GROUP BY s.id';

    if (filter.orderBy) {
      query += ` ORDER BY ${filter.orderBy}`;
    } else {
      query += ' ORDER BY s.sale_date DESC';
    }

    if (filter.limit) {
      query += ` LIMIT ${filter.limit}`;
      if (filter.offset) {
        query += ` OFFSET ${filter.offset}`;
      }
    }

    const stmt = db.prepare(query);
    return stmt.all(...params);
  } catch (error) {
    console.error('Get sales error:', error);
    throw error;
  }
};

/**
 * Get customers with purchase stats
 */
const getCustomersWithStats = (filter = {}) => {
  try {
    const db = getDatabase();
    let query = `
      SELECT 
        c.*,
        COUNT(s.id) as purchase_count,
        COALESCE(SUM(s.total_amount), 0) as total_spent,
        COALESCE(MAX(s.sale_date), NULL) as last_purchase_date,
        COALESCE(AVG(s.total_amount), 0) as avg_purchase
      FROM customers c
      LEFT JOIN sales s ON c.id = s.customer_id
      WHERE c.is_active = 1
    `;

    const params = [];

    if (filter.search) {
      query += ' AND (c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?)';
      const searchTerm = `%${filter.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (filter.minSpent !== undefined) {
      query += ` HAVING SUM(s.total_amount) >= ?`;
      params.push(filter.minSpent);
    }

    query += ' GROUP BY c.id';

    if (filter.orderBy) {
      query += ` ORDER BY ${filter.orderBy}`;
    } else {
      query += ' ORDER BY c.name ASC';
    }

    const stmt = db.prepare(query);
    return stmt.all(...params);
  } catch (error) {
    console.error('Get customers error:', error);
    throw error;
  }
};

/**
 * Get sales report metrics
 */
const getSalesMetrics = (startDate, endDate) => {
  try {
    const db = getDatabase();

    const metrics = db
      .prepare(`
        SELECT 
          COUNT(*) as total_transactions,
          SUM(total_amount) as total_revenue,
          SUM(tax) as total_tax,
          SUM(discount) as total_discount,
          AVG(total_amount) as avg_transaction,
          MIN(total_amount) as min_transaction,
          MAX(total_amount) as max_transaction,
          COUNT(DISTINCT customer_id) as unique_customers,
          COUNT(DISTINCT user_id) as unique_users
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
      `)
      .all(startDate, endDate);

    return { metrics, byPaymentMethod };
  } catch (error) {
    console.error('Get sales metrics error:', error);
    throw error;
  }
};

module.exports = {
  // Basic operations
  selectAll,
  selectOne,
  insert,
  update,
  deleteRecord,
  getById,
  getAll,
  count,
  transaction,

  // Advanced queries
  getProductsWithStatus,
  getSalesWithDetails,
  getCustomersWithStats,
  getSalesMetrics,
};
