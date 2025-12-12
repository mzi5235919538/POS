const { ipcMain } = require('electron');
const { getDatabase } = require('./database');

// Import all handlers
const {
  handleCreateSale,
  handleGetSales,
  handleGetSale,
  handleGetSalesSummary,
  handleDeleteSale,
} = require('./handlers/salesHandlers');

const {
  handleGetProducts,
  handleGetLowStockProducts,
  handleCreateProduct,
  handleUpdateProduct,
  handleAdjustStock,
  handleGetInventoryHistory,
  handleGetInventoryValuation,
  handleDeleteProduct,
} = require('./handlers/inventoryHandlers');

const {
  handleGetCustomers,
  handleCreateCustomer,
  handleUpdateCustomer,
  handleDeleteCustomer,
} = require('./handlers/customerHandlers');

const {
  handleGetSalesReport,
  handleGetInventoryReport,
} = require('./handlers/reportHandlers');

const {
  handleGetCategories,
  handleCreateCategory,
  handleUpdateCategory,
  handleDeleteCategory,
  handleGetSuppliers,
  handleCreateSupplier,
  handleUpdateSupplier,
  handleDeleteSupplier,
  handleGetSupplierDetails,
} = require('./handlers/categorySupplierHandlers');

const {
  handleGetUsers,
  handleCreateUser,
  handleLogin,
  handleUpdateUser,
  handleChangePassword,
  handleDeleteUser,
  handleGetUserStats,
  handleResetPassword,
} = require('./handlers/userHandlers');

/**
 * Register all IPC handlers for communication between Electron main and React frontend
 */
const registerIpcHandlers = () => {
  // ============ Sales Handlers ============
  ipcMain.handle('create-sale', handleCreateSale);
  ipcMain.handle('get-sales', handleGetSales);
  ipcMain.handle('get-sale', handleGetSale);
  ipcMain.handle('get-sales-summary', handleGetSalesSummary);
  ipcMain.handle('delete-sale', handleDeleteSale);

  // ============ Inventory Handlers ============
  ipcMain.handle('get-products', handleGetProducts);
  ipcMain.handle('get-low-stock-products', handleGetLowStockProducts);
  ipcMain.handle('create-product', handleCreateProduct);
  ipcMain.handle('update-product', handleUpdateProduct);
  ipcMain.handle('adjust-stock', handleAdjustStock);
  ipcMain.handle('get-inventory-history', handleGetInventoryHistory);
  ipcMain.handle('get-inventory-valuation', handleGetInventoryValuation);
  ipcMain.handle('delete-product', handleDeleteProduct);

  // ============ Customer Handlers ============
  ipcMain.handle('get-customers', handleGetCustomers);
  ipcMain.handle('create-customer', handleCreateCustomer);
  ipcMain.handle('update-customer', handleUpdateCustomer);
  ipcMain.handle('delete-customer', handleDeleteCustomer);

  // ============ Report Handlers ============
  ipcMain.handle('get-sales-report', handleGetSalesReport);
  ipcMain.handle('get-inventory-report', handleGetInventoryReport);

  // ============ Category Handlers ============
  ipcMain.handle('get-categories', handleGetCategories);
  ipcMain.handle('create-category', handleCreateCategory);
  ipcMain.handle('update-category', handleUpdateCategory);
  ipcMain.handle('delete-category', handleDeleteCategory);

  // ============ Supplier Handlers ============
  ipcMain.handle('get-suppliers', handleGetSuppliers);
  ipcMain.handle('create-supplier', handleCreateSupplier);
  ipcMain.handle('update-supplier', handleUpdateSupplier);
  ipcMain.handle('delete-supplier', handleDeleteSupplier);
  ipcMain.handle('get-supplier-details', handleGetSupplierDetails);

  // ============ User/Auth Handlers ============
  ipcMain.handle('get-users', handleGetUsers);
  ipcMain.handle('create-user', handleCreateUser);
  ipcMain.handle('login', handleLogin);
  ipcMain.handle('update-user', handleUpdateUser);
  ipcMain.handle('change-password', handleChangePassword);
  ipcMain.handle('delete-user', handleDeleteUser);
  ipcMain.handle('get-user-stats', handleGetUserStats);
  ipcMain.handle('reset-password', handleResetPassword);
};

module.exports = {
  registerIpcHandlers,
};
