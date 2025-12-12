# Frontend Integration Guide

## Overview
This guide explains how to use the updated backend handlers with the new database schema in your React components.

## Table of Contents
1. [Authentication Setup](#authentication-setup)
2. [Sales Module Updates](#sales-module-updates)
3. [Inventory Module Updates](#inventory-module-updates)
4. [Categories & Suppliers](#categories--suppliers)
5. [Query Examples](#query-examples)

---

## Authentication Setup

### Create an Auth Context
Create `src/context/AuthContext.js`:

```javascript
import React, { createContext, useState, useCallback } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (username, password) => {
    setLoading(true);
    try {
      const response = await window.api.invoke('login', { username, password });
      if (response.success) {
        setUser(response.user);
        return { success: true };
      } else {
        return { success: false, error: response.error };
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const changePassword = useCallback(async (oldPassword, newPassword) => {
    try {
      const response = await window.api.invoke('change-password', {
        userId: user.id,
        oldPassword,
        newPassword
      });
      return response;
    } catch (error) {
      return { success: false, error: error.message };
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Create Login Component
Create `src/components/LoginModal.js`:

```javascript
import React, { useState } from 'react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function LoginModal() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login(username, password);
    if (!result.success) {
      setError(result.error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-96">
        <h1 className="text-2xl font-bold text-white mb-6">POS Login</h1>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded"
            />
          </div>

          {error && <div className="text-red-400 mb-4">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

---

## Sales Module Updates

### Updated Sales Component
Key changes needed in `src/pages/Sales.js`:

```javascript
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function Sales() {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Calculate totals including tax
  const calculateTotals = () => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const taxAmount = subtotal * 0.08; // 8% tax
    const total = subtotal + taxAmount;

    return { subtotal, taxAmount, total };
  };

  const handleCreateSale = async (paymentMethod) => {
    try {
      const { subtotal, taxAmount, total } = calculateTotals();

      const response = await window.api.invoke('create-sale', {
        customerId: selectedCustomer?.id,
        userId: user.id, // NEW: Required field
        items: cartItems.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          unitPrice: item.price,
          discountPercent: item.discount || 0,
          discountAmount: item.discountAmount || 0,
          taxAmount: (item.lineTotal * 0.08),
          lineTotal: item.lineTotal * 1.08
        })),
        subtotal,
        taxAmount,
        discountAmount: 0,
        totalAmount: total,
        paymentMethod,
        paymentStatus: 'completed',
        notes: ''
      });

      if (response.success) {
        console.log('Sale created:', response.saleNumber);
        setCartItems([]);
        setSelectedCustomer(null);
      }
    } catch (error) {
      console.error('Sale error:', error);
    }
  };

  return (
    // Component JSX with updated handler calls
  );
}
```

---

## Inventory Module Updates

### Get Products with Inventory Status
Update `src/pages/Inventory.js`:

```javascript
import { useEffect, useState } from 'react';

export function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    categoryId: null,
    stockStatus: null
  });

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await window.api.invoke('get-products', filters);
      if (response.success) {
        setProducts(response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  // NEW: Get low stock products
  const fetchLowStockProducts = async () => {
    const response = await window.api.invoke('get-low-stock-products');
    if (response.success) {
      return response.data; // Use in alert/warning display
    }
  };

  // NEW: Create product with supplier
  const handleCreateProduct = async (productData) => {
    const response = await window.api.invoke('create-product', {
      ...productData,
      categoryId: productData.categoryId,
      supplierId: productData.supplierId, // NEW field
      barcode: productData.barcode // NEW field
    });

    if (response.success) {
      fetchProducts();
    }
    return response;
  };

  // NEW: Adjust stock for corrections
  const handleStockAdjustment = async (productId, quantity, reason) => {
    const response = await window.api.invoke('adjust-stock', {
      productId,
      quantityChange: quantity,
      reason,
      reference: { type: 'stock_adjustment' }
    });

    if (response.success) {
      fetchProducts();
    }
    return response;
  };

  // NEW: View inventory transaction history
  const handleViewHistory = async (productId) => {
    const response = await window.api.invoke('get-inventory-history', productId);
    if (response.success) {
      // Display in modal
      return response.data;
    }
  };

  // NEW: Get inventory valuation
  const handleGetValuation = async () => {
    const response = await window.api.invoke('get-inventory-valuation');
    if (response.success) {
      console.log('Inventory Value:', response.data);
    }
  };

  return (
    <div className="p-6">
      {/* Filters */}
      <div className="mb-6 space-y-4">
        <input
          placeholder="Search by name, SKU, or barcode"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="w-full px-4 py-2 bg-gray-700 text-white rounded"
        />

        <select
          value={filters.stockStatus}
          onChange={(e) => setFilters({ ...filters, stockStatus: e.target.value || null })}
          className="w-full px-4 py-2 bg-gray-700 text-white rounded"
        >
          <option value="">All Stock Levels</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-gray-800 rounded-lg overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-700">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-t border-gray-700">
                <td className="px-4 py-3">{product.sku}</td>
                <td className="px-4 py-3">{product.name}</td>
                <td className="px-4 py-3">{product.category_name}</td>
                <td className="px-4 py-3">{product.supplier_name}</td>
                <td className="px-4 py-3">{product.quantity}</td>
                <td className="px-4 py-3">${product.price}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    product.stock_status === 'in_stock' ? 'bg-green-900 text-green-200' :
                    product.stock_status === 'low_stock' ? 'bg-yellow-900 text-yellow-200' :
                    'bg-red-900 text-red-200'
                  }`}>
                    {product.stock_status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => handleViewHistory(product.id)}>
                    History
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

---

## Categories & Suppliers

### Create Categories Modal
```javascript
import { useState } from 'react';

export function CategoriesModal({ onClose, onRefresh }) {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');

  const handleCreateCategory = async () => {
    const response = await window.api.invoke('create-category', {
      name: newCategory,
      description: ''
    });

    if (response.success) {
      setNewCategory('');
      onRefresh();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-gray-800 p-6 rounded-lg w-96">
        <h2 className="text-xl font-bold text-white mb-4">Manage Categories</h2>

        <input
          placeholder="New category name"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="w-full px-4 py-2 bg-gray-700 text-white rounded mb-4"
        />

        <button
          onClick={handleCreateCategory}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Add Category
        </button>

        <button
          onClick={onClose}
          className="w-full bg-gray-600 text-white py-2 rounded mt-2"
        >
          Close
        </button>
      </div>
    </div>
  );
}
```

### Create Suppliers Modal
```javascript
export function SuppliersModal({ onClose, onRefresh }) {
  const [suppliers, setSuppliers] = useState([]);
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  const handleCreateSupplier = async () => {
    const response = await window.api.invoke('create-supplier', newSupplier);

    if (response.success) {
      setNewSupplier({ name: '', email: '', phone: '', address: '' });
      onRefresh();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-gray-800 p-6 rounded-lg w-96">
        <h2 className="text-xl font-bold text-white mb-4">Add Supplier</h2>

        <input
          placeholder="Supplier name"
          value={newSupplier.name}
          onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
          className="w-full px-4 py-2 bg-gray-700 text-white rounded mb-3"
        />

        <input
          placeholder="Email"
          value={newSupplier.email}
          onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })}
          className="w-full px-4 py-2 bg-gray-700 text-white rounded mb-3"
        />

        <input
          placeholder="Phone"
          value={newSupplier.phone}
          onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
          className="w-full px-4 py-2 bg-gray-700 text-white rounded mb-3"
        />

        <button
          onClick={handleCreateSupplier}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Add Supplier
        </button>

        <button
          onClick={onClose}
          className="w-full bg-gray-600 text-white py-2 rounded mt-2"
        >
          Close
        </button>
      </div>
    </div>
  );
}
```

---

## Query Examples

### Get Sales Summary
```javascript
const fetchSalesSummary = async (startDate, endDate) => {
  const response = await window.api.invoke('get-sales-summary', {
    startDate,
    endDate
  });

  if (response.success) {
    const { summary, byPaymentMethod, topProducts, topCustomers } = response.data;
    console.log('Total Revenue:', summary.total_revenue);
    console.log('Total Customers:', summary.unique_customers);
    console.log('Top Products:', topProducts);
  }
};
```

### Get Inventory Valuation
```javascript
const fetchInventoryValuation = async () => {
  const response = await window.api.invoke('get-inventory-valuation');

  if (response.success) {
    const { summary, byCategory } = response.data;
    console.log('Total Inventory Value:', summary.total_retail_value);
    console.log('Total Cost:', summary.total_cost_value);
    byCategory.forEach(cat => {
      console.log(`${cat.category}: ${cat.total_retail_value}`);
    });
  }
};
```

### Search Customers
```javascript
const searchCustomers = async (searchTerm) => {
  const response = await window.api.invoke('get-customers', {
    search: searchTerm
  });

  if (response.success) {
    return response.data; // List of customers
  }
};
```

---

## Best Practices

1. **Always check response.success** before using data
2. **Use try-catch** for error handling
3. **Show loading states** during async operations
4. **Validate user input** before sending to backend
5. **Use transactions** for multi-step operations
6. **Cache data** where appropriate to reduce queries
7. **Implement pagination** for large data sets
8. **Log user actions** for audit trails

