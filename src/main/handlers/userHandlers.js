const { getDatabase } = require('../database');
const crypto = require('crypto');

/**
 * Simple hash function for demo purposes
 * In production, use bcrypt or similar
 */
const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

/**
 * Verify password
 */
const verifyPassword = (password, hash) => {
  return hashPassword(password) === hash;
};

/**
 * Get all users
 */
const handleGetUsers = async (event, filter = {}) => {
  try {
    const db = getDatabase();
    let query = `
      SELECT 
        id, username, full_name, email, role, is_active,
        last_login, created_at
      FROM users
      WHERE 1=1
    `;

    const params = [];

    if (filter?.role) {
      query += ` AND role = ?`;
      params.push(filter.role);
    }

    if (filter?.search) {
      query += ` AND (username LIKE ? OR full_name LIKE ? OR email LIKE ?)`;
      const searchTerm = `%${filter.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (filter?.activeOnly !== false) {
      query += ` AND is_active = 1`;
    }

    query += ` ORDER BY full_name ASC`;

    const stmt = db.prepare(query);
    const users = stmt.all(...params);

    return { success: true, data: users };
  } catch (error) {
    console.error('Get users error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Create user
 */
const handleCreateUser = async (event, data) => {
  try {
    const db = getDatabase();
    const { username, password, fullName, email, role = 'cashier' } = data;

    if (!username || !password || !fullName) {
      return {
        success: false,
        error: 'Username, password, and full name are required',
      };
    }

    // Check for duplicate username
    const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);

    if (existingUser) {
      return { success: false, error: 'Username already exists' };
    }

    // Check for duplicate email
    if (email) {
      const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

      if (existingEmail) {
        return { success: false, error: 'Email already exists' };
      }
    }

    const passwordHash = hashPassword(password);

    const stmt = db.prepare(`
      INSERT INTO users (
        username, password_hash, full_name, email, role, is_active
      ) VALUES (?, ?, ?, ?, ?, 1)
    `);

    const result = stmt.run(username, passwordHash, fullName, email || null, role);

    return {
      success: true,
      userId: result.lastInsertRowid,
      message: 'User created successfully',
    };
  } catch (error) {
    console.error('Create user error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * User login
 */
const handleLogin = async (event, data) => {
  try {
    const db = getDatabase();
    const { username, password } = data;

    if (!username || !password) {
      return { success: false, error: 'Username and password are required' };
    }

    const user = db
      .prepare(
        `
      SELECT * FROM users WHERE username = ? AND is_active = 1
    `
      )
      .get(username);

    if (!user) {
      return { success: false, error: 'Invalid username or password' };
    }

    if (!verifyPassword(password, user.password_hash)) {
      return { success: false, error: 'Invalid username or password' };
    }

    // Update last login
    const updateStmt = db.prepare(`
      UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?
    `);

    updateStmt.run(user.id);

    // Return user data without password
    const { password_hash, ...userWithoutPassword } = user;

    return {
      success: true,
      user: userWithoutPassword,
      message: 'Login successful',
    };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update user
 */
const handleUpdateUser = async (event, id, data) => {
  try {
    const db = getDatabase();
    const { fullName, email, role, isActive } = data;

    const stmt = db.prepare(`
      UPDATE users
      SET full_name = ?,
          email = ?,
          role = ?,
          is_active = ?
      WHERE id = ?
    `);

    stmt.run(fullName, email || null, role, isActive !== undefined ? isActive : 1, id);

    return { success: true, message: 'User updated successfully' };
  } catch (error) {
    console.error('Update user error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Change password
 */
const handleChangePassword = async (event, data) => {
  try {
    const db = getDatabase();
    const { userId, oldPassword, newPassword } = data;

    if (!userId || !oldPassword || !newPassword) {
      return {
        success: false,
        error: 'User ID, old password, and new password are required',
      };
    }

    // Get user
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    // Verify old password
    if (!verifyPassword(oldPassword, user.password_hash)) {
      return { success: false, error: 'Current password is incorrect' };
    }

    // Update password
    const newHash = hashPassword(newPassword);
    const updateStmt = db.prepare(`
      UPDATE users SET password_hash = ? WHERE id = ?
    `);

    updateStmt.run(newHash, userId);

    return { success: true, message: 'Password changed successfully' };
  } catch (error) {
    console.error('Change password error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete user (soft delete)
 */
const handleDeleteUser = async (event, id) => {
  try {
    const db = getDatabase();

    // Check if user has sales
    const sale = db.prepare('SELECT id FROM sales WHERE user_id = ?').get(id);

    if (sale) {
      // Deactivate instead of deleting
      const stmt = db.prepare('UPDATE users SET is_active = 0 WHERE id = ?');
      stmt.run(id);

      return {
        success: true,
        message: 'User deactivated (still in sales history)',
      };
    }

    // If no sales, can fully delete
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    stmt.run(id);

    return { success: true, message: 'User deleted successfully' };
  } catch (error) {
    console.error('Delete user error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get user login statistics
 */
const handleGetUserStats = async (event) => {
  try {
    const db = getDatabase();

    const stats = db
      .prepare(`
        SELECT 
          u.id,
          u.username,
          u.full_name,
          u.role,
          COUNT(s.id) as sales_count,
          SUM(s.total_amount) as total_sales_amount,
          MAX(s.sale_date) as last_sale_date,
          u.last_login
        FROM users u
        LEFT JOIN sales s ON u.id = s.user_id
        WHERE u.is_active = 1
        GROUP BY u.id
        ORDER BY sales_count DESC
      `)
      .all();

    return { success: true, data: stats };
  } catch (error) {
    console.error('Get user stats error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Reset user password (admin function)
 */
const handleResetPassword = async (event, userId, newPassword) => {
  try {
    const db = getDatabase();

    if (!userId || !newPassword) {
      return { success: false, error: 'User ID and new password are required' };
    }

    const passwordHash = hashPassword(newPassword);

    const stmt = db.prepare(`
      UPDATE users SET password_hash = ? WHERE id = ?
    `);

    stmt.run(passwordHash, userId);

    return { success: true, message: 'Password reset successfully' };
  } catch (error) {
    console.error('Reset password error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  handleGetUsers,
  handleCreateUser,
  handleLogin,
  handleUpdateUser,
  handleChangePassword,
  handleDeleteUser,
  handleGetUserStats,
  handleResetPassword,
};
