const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ipcRenderer', {
  invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
  send: (channel, ...args) => ipcRenderer.send(channel, ...args),
  on: (channel, listener) => {
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  },
});

contextBridge.exposeInMainWorld('api', {
  // Sales
  createSale: (data) => ipcRenderer.invoke('create-sale', data),
  getSales: (filter) => ipcRenderer.invoke('get-sales', filter),
  getSaleById: (id) => ipcRenderer.invoke('get-sale', id),
  
  // Inventory
  getProducts: (filter) => ipcRenderer.invoke('get-products', filter),
  createProduct: (data) => ipcRenderer.invoke('create-product', data),
  updateProduct: (id, data) => ipcRenderer.invoke('update-product', id, data),
  deleteProduct: (id) => ipcRenderer.invoke('delete-product', id),
  
  // Customers
  getCustomers: () => ipcRenderer.invoke('get-customers'),
  createCustomer: (data) => ipcRenderer.invoke('create-customer', data),
  updateCustomer: (id, data) => ipcRenderer.invoke('update-customer', id, data),
  deleteCustomer: (id) => ipcRenderer.invoke('delete-customer', id),
  
  // Reports
  getSalesReport: (params) => ipcRenderer.invoke('get-sales-report', params),
  getInventoryReport: () => ipcRenderer.invoke('get-inventory-report'),
});
