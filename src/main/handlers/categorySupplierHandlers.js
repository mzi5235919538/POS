const { getDatabase } = require('../database');

/**
 * Category Handlers
 */

/**
 * Get all categories
 */
const handleGetCategories = async (event) => {
  try {
    const db = getDatabase();

    const categories = db
      .prepare(`
        SELECT 
          c.*,
          COUNT(p.id) as product_count
        FROM categories c
        LEFT JOIN products p ON c.id = p.category_id
        GROUP BY c.id
        ORDER BY c.name ASC
      `)
      .all();

    return { success: true, data: categories };
  } catch (error) {
    console.error('Get categories error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Create category
 */
const handleCreateCategory = async (event, data) => {
  try {
    const db = getDatabase();
    const { name, description } = data;

    if (!name) {
      return { success: false, error: 'Category name is required' };
    }

    const stmt = db.prepare(`
      INSERT INTO categories (name, description)
      VALUES (?, ?)
    `);

    const result = stmt.run(name, description || null);

    return {
      success: true,
      categoryId: result.lastInsertRowid,
      message: 'Category created successfully',
    };
  } catch (error) {
    console.error('Create category error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update category
 */
const handleUpdateCategory = async (event, id, data) => {
  try {
    const db = getDatabase();
    const { name, description } = data;

    const stmt = db.prepare(`
      UPDATE categories
      SET name = ?, description = ?
      WHERE id = ?
    `);

    stmt.run(name, description || null, id);

    return { success: true, message: 'Category updated successfully' };
  } catch (error) {
    console.error('Update category error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete category
 */
const handleDeleteCategory = async (event, id) => {
  try {
    const db = getDatabase();

    // Check if category has products
    const product = db.prepare('SELECT id FROM products WHERE category_id = ?').get(id);

    if (product) {
      return {
        success: false,
        error: 'Cannot delete category that has products',
      };
    }

    const stmt = db.prepare('DELETE FROM categories WHERE id = ?');
    stmt.run(id);

    return { success: true, message: 'Category deleted successfully' };
  } catch (error) {
    console.error('Delete category error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Supplier Handlers
 */

/**
 * Get all suppliers
 */
const handleGetSuppliers = async (event, filter = {}) => {
  try {
    const db = getDatabase();
    let query = `
      SELECT 
        s.*,
        COUNT(p.id) as product_count
      FROM suppliers s
      LEFT JOIN products p ON s.id = p.supplier_id
    `;

    const params = [];

    if (filter?.search) {
      query += ` WHERE (s.name LIKE ? OR s.email LIKE ? OR s.phone LIKE ?)`;
      const searchTerm = `%${filter.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` GROUP BY s.id ORDER BY s.name ASC`;

    const stmt = db.prepare(query);
    const suppliers = stmt.all(...params);

    return { success: true, data: suppliers };
  } catch (error) {
    console.error('Get suppliers error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Create supplier
 */
const handleCreateSupplier = async (event, data) => {
  try {
    const db = getDatabase();
    const {
      name,
      contactPerson,
      email,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      notes,
    } = data;

    if (!name) {
      return { success: false, error: 'Supplier name is required' };
    }

    const stmt = db.prepare(`
      INSERT INTO suppliers (
        name, contact_person, email, phone,
        address, city, state, zip_code, country, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      name,
      contactPerson || null,
      email || null,
      phone || null,
      address || null,
      city || null,
      state || null,
      zipCode || null,
      country || null,
      notes || null
    );

    return {
      success: true,
      supplierId: result.lastInsertRowid,
      message: 'Supplier created successfully',
    };
  } catch (error) {
    console.error('Create supplier error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update supplier
 */
const handleUpdateSupplier = async (event, id, data) => {
  try {
    const db = getDatabase();
    const {
      name,
      contactPerson,
      email,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      notes,
    } = data;

    const stmt = db.prepare(`
      UPDATE suppliers
      SET name = ?,
          contact_person = ?,
          email = ?,
          phone = ?,
          address = ?,
          city = ?,
          state = ?,
          zip_code = ?,
          country = ?,
          notes = ?
      WHERE id = ?
    `);

    stmt.run(
      name,
      contactPerson || null,
      email || null,
      phone || null,
      address || null,
      city || null,
      state || null,
      zipCode || null,
      country || null,
      notes || null,
      id
    );

    return { success: true, message: 'Supplier updated successfully' };
  } catch (error) {
    console.error('Update supplier error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete supplier
 */
const handleDeleteSupplier = async (event, id) => {
  try {
    const db = getDatabase();

    // Check if supplier has products
    const product = db.prepare('SELECT id FROM products WHERE supplier_id = ?').get(id);

    if (product) {
      return {
        success: false,
        error: 'Cannot delete supplier that has products',
      };
    }

    const stmt = db.prepare('DELETE FROM suppliers WHERE id = ?');
    stmt.run(id);

    return { success: true, message: 'Supplier deleted successfully' };
  } catch (error) {
    console.error('Delete supplier error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get supplier details with products
 */
const handleGetSupplierDetails = async (event, supplierId) => {
  try {
    const db = getDatabase();

    const supplier = db
      .prepare(
        `
      SELECT * FROM suppliers WHERE id = ?
    `
      )
      .get(supplierId);

    if (!supplier) {
      return { success: false, error: 'Supplier not found' };
    }

    const products = db
      .prepare(
        `
      SELECT * FROM products WHERE supplier_id = ? AND is_active = 1
      ORDER BY name ASC
    `
      )
      .all(supplierId);

    return {
      success: true,
      data: {
        ...supplier,
        products,
      },
    };
  } catch (error) {
    console.error('Get supplier details error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  // Categories
  handleGetCategories,
  handleCreateCategory,
  handleUpdateCategory,
  handleDeleteCategory,

  // Suppliers
  handleGetSuppliers,
  handleCreateSupplier,
  handleUpdateSupplier,
  handleDeleteSupplier,
  handleGetSupplierDetails,
};
