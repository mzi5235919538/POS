const { getDatabase } = require('../database');

/**
 * Get products with inventory status and supplier details
 */
const handleGetProducts = async (event, filter = {}) => {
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

    if (filter?.search) {
      query += ` AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)`;
      const searchTerm = `%${filter.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (filter?.categoryId) {
      query += ` AND p.category_id = ?`;
      params.push(filter.categoryId);
    }

    if (filter?.supplierId) {
      query += ` AND p.supplier_id = ?`;
      params.push(filter.supplierId);
    }

    if (filter?.stockStatus === 'low_stock') {
      query += ` AND p.quantity <= p.reorder_level AND p.quantity > 0`;
    } else if (filter?.stockStatus === 'out_of_stock') {
      query += ` AND p.quantity = 0`;
    } else if (filter?.stockStatus === 'in_stock') {
      query += ` AND p.quantity > p.reorder_level`;
    }

    query += ` ORDER BY p.name ASC`;

    const stmt = db.prepare(query);
    const products = stmt.all(...params);

    return { success: true, data: products };
  } catch (error) {
    console.error('Get products error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get low stock products that need reordering
 */
const handleGetLowStockProducts = async (event) => {
  try {
    const db = getDatabase();

    const products = db
      .prepare(`
        SELECT 
          p.*,
          c.name as category_name,
          s.name as supplier_name,
          (p.reorder_level - p.quantity) as quantity_needed
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE p.is_active = 1 AND p.quantity <= p.reorder_level
        ORDER BY quantity_needed DESC
      `)
      .all();

    return { success: true, data: products };
  } catch (error) {
    console.error('Get low stock error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Create a new product with category and supplier
 */
const handleCreateProduct = async (event, data) => {
  try {
    const db = getDatabase();
    const {
      sku,
      barcode,
      name,
      description,
      categoryId,
      supplierId,
      price,
      cost,
      quantity,
      reorderLevel,
      imagePath,
    } = data;

    // Check for duplicate SKU
    const existingSku = db.prepare('SELECT id FROM products WHERE sku = ?').get(sku);

    if (existingSku) {
      return { success: false, error: 'SKU already exists' };
    }

    // Check for duplicate barcode
    if (barcode) {
      const existingBarcode = db.prepare('SELECT id FROM products WHERE barcode = ?').get(barcode);

      if (existingBarcode) {
        return { success: false, error: 'Barcode already exists' };
      }
    }

    const stmt = db.prepare(`
      INSERT INTO products (
        sku, barcode, name, description, category_id, supplier_id,
        price, cost, quantity, reorder_level, image_path, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const result = stmt.run(
      sku,
      barcode || null,
      name,
      description || null,
      categoryId || null,
      supplierId || null,
      price,
      cost || 0,
      quantity || 0,
      reorderLevel || 10,
      imagePath || null
    );

    const productId = result.lastInsertRowid;

    // Log initial stock transaction
    const txnStmt = db.prepare(`
      INSERT INTO inventory_transactions (
        product_id, transaction_type, quantity_change,
        reference_type, notes
      ) VALUES (?, ?, ?, ?, ?)
    `);

    if (quantity > 0) {
      txnStmt.run(productId, 'stock_in', quantity, 'product_creation', `Initial stock for ${name}`);
    }

    return {
      success: true,
      productId,
      message: 'Product created successfully',
    };
  } catch (error) {
    console.error('Create product error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update product details
 */
const handleUpdateProduct = async (event, id, data) => {
  try {
    const db = getDatabase();
    const {
      name,
      description,
      categoryId,
      supplierId,
      price,
      cost,
      reorderLevel,
      imagePath,
      isActive,
    } = data;

    const stmt = db.prepare(`
      UPDATE products
      SET name = ?,
          description = ?,
          category_id = ?,
          supplier_id = ?,
          price = ?,
          cost = ?,
          reorder_level = ?,
          image_path = ?,
          is_active = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(
      name,
      description || null,
      categoryId || null,
      supplierId || null,
      price,
      cost || 0,
      reorderLevel || 10,
      imagePath || null,
      isActive !== undefined ? isActive : 1,
      id
    );

    return { success: true, message: 'Product updated successfully' };
  } catch (error) {
    console.error('Update product error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Adjust product stock (for corrections, receipts, etc.)
 */
const handleAdjustStock = async (event, data) => {
  try {
    const db = getDatabase();
    const { productId, quantityChange, reason, reference, userId } = data;

    if (!quantityChange) {
      return { success: false, error: 'Quantity change is required' };
    }

    const transaction = db.transaction(() => {
      // Update product quantity
      const updateStmt = db.prepare(`
        UPDATE products SET quantity = quantity + ? WHERE id = ?
      `);

      updateStmt.run(quantityChange, productId);

      // Log transaction
      const txnStmt = db.prepare(`
        INSERT INTO inventory_transactions (
          product_id, transaction_type, quantity_change,
          reference_type, reference_id, user_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      txnStmt.run(
        productId,
        'stock_adjustment',
        quantityChange,
        reference?.type || 'manual',
        reference?.id || null,
        userId || null,
        reason || `Manual adjustment: ${quantityChange > 0 ? 'added' : 'removed'}`
      );

      return { success: true };
    });

    return transaction();
  } catch (error) {
    console.error('Adjust stock error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get inventory transaction history for a product
 */
const handleGetInventoryHistory = async (event, productId) => {
  try {
    const db = getDatabase();

    const transactions = db
      .prepare(`
        SELECT 
          it.*,
          u.full_name as user_name
        FROM inventory_transactions it
        LEFT JOIN users u ON it.user_id = u.id
        WHERE it.product_id = ?
        ORDER BY it.created_at DESC
        LIMIT 100
      `)
      .all(productId);

    return { success: true, data: transactions };
  } catch (error) {
    console.error('Get inventory history error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get inventory valuation report
 */
const handleGetInventoryValuation = async (event) => {
  try {
    const db = getDatabase();

    const valuation = db
      .prepare(`
        SELECT 
          c.name as category,
          COUNT(p.id) as item_count,
          SUM(p.quantity) as total_quantity,
          SUM(p.quantity * p.cost) as total_cost,
          SUM(p.quantity * p.price) as total_retail_value
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = 1
        GROUP BY c.id
        ORDER BY total_retail_value DESC
      `)
      .all();

    const summary = db
      .prepare(`
        SELECT 
          COUNT(p.id) as total_products,
          SUM(p.quantity) as total_quantity,
          SUM(p.quantity * p.cost) as total_cost_value,
          SUM(p.quantity * p.price) as total_retail_value
        FROM products p
        WHERE p.is_active = 1
      `)
      .get();

    return {
      success: true,
      data: {
        summary,
        byCategory: valuation,
      },
    };
  } catch (error) {
    console.error('Get inventory valuation error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Soft delete product (set is_active = 0)
 */
const handleDeleteProduct = async (event, id) => {
  try {
    const db = getDatabase();

    // Soft delete - check if product has been sold
    const saleItem = db.prepare(`SELECT id FROM sale_items WHERE product_id = ?`).get(id);

    if (saleItem) {
      // Just deactivate instead of deleting
      const stmt = db.prepare('UPDATE products SET is_active = 0 WHERE id = ?');
      stmt.run(id);

      return {
        success: true,
        message: 'Product deactivated (still in sales history)',
      };
    }

    // If never sold, can fully delete
    const stmt = db.prepare('DELETE FROM products WHERE id = ?');
    stmt.run(id);

    return { success: true, message: 'Product deleted' };
  } catch (error) {
    console.error('Delete product error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  handleGetProducts,
  handleGetLowStockProducts,
  handleCreateProduct,
  handleUpdateProduct,
  handleAdjustStock,
  handleGetInventoryHistory,
  handleGetInventoryValuation,
  handleDeleteProduct,
};
