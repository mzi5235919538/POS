const { getDatabase } = require('../database');

const handleGetCustomers = async (event) => {
  try {
    const db = getDatabase();
    const customers = db.prepare(`SELECT * FROM customers ORDER BY name ASC`).all();

    return { success: true, data: customers };
  } catch (error) {
    console.error('Get customers error:', error);
    return { success: false, error: error.message };
  }
};

const handleCreateCustomer = async (event, data) => {
  try {
    const db = getDatabase();
    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
      customerType,
    } = data;

    const stmt = db.prepare(`
      INSERT INTO customers (
        name, email, phone, address, city, state, postal_code, customer_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      name,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
      customerType || 'retail'
    );

    return {
      success: true,
      customerId: result.lastInsertRowid,
    };
  } catch (error) {
    console.error('Create customer error:', error);
    return { success: false, error: error.message };
  }
};

const handleUpdateCustomer = async (event, id, data) => {
  try {
    const db = getDatabase();
    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
      customerType,
    } = data;

    const stmt = db.prepare(`
      UPDATE customers
      SET name = ?, email = ?, phone = ?, address = ?,
          city = ?, state = ?, postal_code = ?,
          customer_type = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(name, email, phone, address, city, state, postalCode, customerType, id);

    return { success: true };
  } catch (error) {
    console.error('Update customer error:', error);
    return { success: false, error: error.message };
  }
};

const handleDeleteCustomer = async (event, id) => {
  try {
    const db = getDatabase();

    // Check if customer has sales
    const sale = db.prepare(`SELECT id FROM sales WHERE customer_id = ?`).get(id);

    if (sale) {
      return {
        success: false,
        error: 'Cannot delete customer with existing sales history',
      };
    }

    const stmt = db.prepare(`DELETE FROM customers WHERE id = ?`);
    stmt.run(id);

    return { success: true };
  } catch (error) {
    console.error('Delete customer error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  handleGetCustomers,
  handleCreateCustomer,
  handleUpdateCustomer,
  handleDeleteCustomer,
};
