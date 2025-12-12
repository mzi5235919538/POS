# POS System IPC API Reference

## Overview
This document describes all IPC (Inter-Process Communication) handlers available in the POS system for frontend-to-backend communication.

## Authentication Handlers

### `login`
Authenticate a user and return user details on success.
```javascript
await window.api.invoke('login', {
  username: string,
  password: string
})
// Returns: { success: boolean, user: object, message: string }
```

### `get-users`
Get list of users with optional filters.
```javascript
await window.api.invoke('get-users', {
  role?: 'admin' | 'manager' | 'cashier',
  search?: string,
  activeOnly?: boolean
})
// Returns: { success: boolean, data: array }
```

### `create-user`
Create a new POS system user.
```javascript
await window.api.invoke('create-user', {
  username: string,
  password: string,
  fullName: string,
  email?: string,
  role?: 'cashier' // default
})
// Returns: { success: boolean, userId: number, message: string }
```

### `update-user`
Update user information.
```javascript
await window.api.invoke('update-user', userId, {
  fullName: string,
  email?: string,
  role: string,
  isActive: boolean
})
// Returns: { success: boolean, message: string }
```

### `change-password`
Change user's own password.
```javascript
await window.api.invoke('change-password', {
  userId: number,
  oldPassword: string,
  newPassword: string
})
// Returns: { success: boolean, message: string }
```

### `reset-password`
Reset user password (admin function).
```javascript
await window.api.invoke('reset-password', userId, newPassword)
// Returns: { success: boolean, message: string }
```

### `delete-user`
Deactivate or delete user.
```javascript
await window.api.invoke('delete-user', userId)
// Returns: { success: boolean, message: string }
```

### `get-user-stats`
Get user sales statistics.
```javascript
await window.api.invoke('get-user-stats')
// Returns: {
//   success: boolean,
//   data: [{
//     id, username, full_name, role,
//     sales_count, total_sales_amount, last_sale_date, last_login
//   }]
// }
```

---

## Sales Handlers

### `create-sale`
Create a new sale transaction with items and payment tracking.
```javascript
await window.api.invoke('create-sale', {
  customerId?: number,
  userId: number,
  items: [{
    productId: number,
    quantity: number,
    unitPrice: number,
    discountPercent?: number,
    discountAmount?: number,
    taxAmount?: number,
    lineTotal: number
  }],
  subtotal: number,
  taxAmount: number,
  discountAmount: number,
  totalAmount: number,
  paymentMethod: 'cash' | 'card',
  paymentStatus?: 'completed',
  notes?: string
})
// Returns: {
//   success: boolean,
//   saleId: number,
//   saleNumber: string,
//   message: string
// }
```

### `get-sales`
Get filtered list of sales with details.
```javascript
await window.api.invoke('get-sales', {
  startDate?: string (YYYY-MM-DD),
  endDate?: string (YYYY-MM-DD),
  customerId?: number,
  userId?: number,
  paymentMethod?: string,
  paymentStatus?: string
})
// Returns: { success: boolean, data: array }
```

### `get-sale`
Get single sale with items and payment transactions.
```javascript
await window.api.invoke('get-sale', saleId)
// Returns: {
//   success: boolean,
//   data: {
//     ...sale,
//     items: array,
//     payments: array
//   }
// }
```

### `get-sales-summary`
Get sales analytics and summary.
```javascript
await window.api.invoke('get-sales-summary', {
  startDate?: string (YYYY-MM-DD),
  endDate?: string (YYYY-MM-DD)
})
// Returns: {
//   success: boolean,
//   data: {
//     summary: { total_transactions, unique_customers, total_revenue, ... },
//     byPaymentMethod: array,
//     topProducts: array,
//     topCustomers: array,
//     dateRange: { startDate, endDate }
//   }
// }
```

### `delete-sale`
Delete sale and reverse inventory and customer stats.
```javascript
await window.api.invoke('delete-sale', saleId)
// Returns: { success: boolean, error?: string }
```

---

## Inventory Handlers

### `get-products`
Get products with inventory status and supplier details.
```javascript
await window.api.invoke('get-products', {
  search?: string,
  categoryId?: number,
  supplierId?: number,
  stockStatus?: 'low_stock' | 'out_of_stock' | 'in_stock'
})
// Returns: { success: boolean, data: array }
```

### `get-low-stock-products`
Get all products below reorder level.
```javascript
await window.api.invoke('get-low-stock-products')
// Returns: {
//   success: boolean,
//   data: [{
//     id, name, sku, quantity, reorder_level,
//     quantity_needed, supplier_name
//   }]
// }
```

### `create-product`
Create new product with category and supplier.
```javascript
await window.api.invoke('create-product', {
  sku: string (unique),
  barcode?: string (unique),
  name: string,
  description?: string,
  categoryId?: number,
  supplierId?: number,
  price: number,
  cost?: number,
  quantity?: number,
  reorderLevel?: number,
  imagePath?: string
})
// Returns: { success: boolean, productId: number, message: string }
```

### `update-product`
Update product details.
```javascript
await window.api.invoke('update-product', productId, {
  name: string,
  description?: string,
  categoryId?: number,
  supplierId?: number,
  price: number,
  cost?: number,
  reorderLevel?: number,
  imagePath?: string,
  isActive?: boolean
})
// Returns: { success: boolean, message: string }
```

### `adjust-stock`
Adjust product quantity for corrections, returns, etc.
```javascript
await window.api.invoke('adjust-stock', {
  productId: number,
  quantityChange: number, // negative for removal
  reason?: string,
  reference?: { type: string, id: number },
  userId?: number
})
// Returns: { success: boolean }
```

### `get-inventory-history`
Get transaction history for a product.
```javascript
await window.api.invoke('get-inventory-history', productId)
// Returns: {
//   success: boolean,
//   data: [{
//     id, product_id, transaction_type, quantity_change,
//     reference_type, reference_id, user_name, created_at, notes
//   }]
// }
```

### `get-inventory-valuation`
Get inventory valuation report by category.
```javascript
await window.api.invoke('get-inventory-valuation')
// Returns: {
//   success: boolean,
//   data: {
//     summary: {
//       total_products, total_quantity,
//       total_cost_value, total_retail_value
//     },
//     byCategory: [{
//       category, item_count, total_quantity,
//       total_cost, total_retail_value
//     }]
//   }
// }
```

### `delete-product`
Soft delete or remove product.
```javascript
await window.api.invoke('delete-product', productId)
// Returns: { success: boolean, message: string }
```

---

## Category Handlers

### `get-categories`
Get all product categories with product counts.
```javascript
await window.api.invoke('get-categories')
// Returns: { success: boolean, data: array }
```

### `create-category`
Create new product category.
```javascript
await window.api.invoke('create-category', {
  name: string,
  description?: string
})
// Returns: { success: boolean, categoryId: number, message: string }
```

### `update-category`
Update category details.
```javascript
await window.api.invoke('update-category', categoryId, {
  name: string,
  description?: string
})
// Returns: { success: boolean, message: string }
```

### `delete-category`
Delete category (must have no products).
```javascript
await window.api.invoke('delete-category', categoryId)
// Returns: { success: boolean, message: string }
```

---

## Supplier Handlers

### `get-suppliers`
Get all suppliers with optional search filter.
```javascript
await window.api.invoke('get-suppliers', {
  search?: string
})
// Returns: { success: boolean, data: array }
```

### `create-supplier`
Create new supplier.
```javascript
await window.api.invoke('create-supplier', {
  name: string,
  contactPerson?: string,
  email?: string,
  phone?: string,
  address?: string,
  city?: string,
  state?: string,
  zipCode?: string,
  country?: string,
  notes?: string
})
// Returns: { success: boolean, supplierId: number, message: string }
```

### `update-supplier`
Update supplier details.
```javascript
await window.api.invoke('update-supplier', supplierId, {
  name: string,
  contactPerson?: string,
  email?: string,
  phone?: string,
  address?: string,
  city?: string,
  state?: string,
  zipCode?: string,
  country?: string,
  notes?: string
})
// Returns: { success: boolean, message: string }
```

### `delete-supplier`
Delete supplier (must have no products).
```javascript
await window.api.invoke('delete-supplier', supplierId)
// Returns: { success: boolean, message: string }
```

### `get-supplier-details`
Get supplier with all their products.
```javascript
await window.api.invoke('get-supplier-details', supplierId)
// Returns: {
//   success: boolean,
//   data: { ...supplier, products: array }
// }
```

---

## Customer Handlers

### `get-customers`
Get list of customers (see customerHandlers.js for details).
```javascript
await window.api.invoke('get-customers', { search?: string })
// Returns: { success: boolean, data: array }
```

### `create-customer`
Create new customer.
```javascript
await window.api.invoke('create-customer', {
  name: string,
  email?: string,
  phone?: string,
  address?: string
})
// Returns: { success: boolean, customerId: number }
```

### `update-customer`
Update customer information.
```javascript
await window.api.invoke('update-customer', customerId, {
  name: string,
  email?: string,
  phone?: string,
  address?: string
})
// Returns: { success: boolean }
```

### `delete-customer`
Delete or deactivate customer.
```javascript
await window.api.invoke('delete-customer', customerId)
// Returns: { success: boolean }
```

---

## Report Handlers

### `get-sales-report`
Get sales report with filters.
```javascript
await window.api.invoke('get-sales-report', {
  startDate?: string,
  endDate?: string
})
// Returns: { success: boolean, data: object }
```

### `get-inventory-report`
Get inventory report.
```javascript
await window.api.invoke('get-inventory-report')
// Returns: { success: boolean, data: object }
```

---

## Frontend Usage Example

```javascript
// In React component
import { useEffect, useState } from 'react';

export function SalesComponent() {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    const result = await window.api.invoke('get-sales', {
      startDate: '2024-01-01',
      endDate: '2024-01-31'
    });

    if (result.success) {
      setSales(result.data);
    }
  };

  const createNewSale = async (saleData) => {
    const result = await window.api.invoke('create-sale', saleData);

    if (result.success) {
      console.log('Sale created:', result.saleNumber);
      fetchSales(); // Refresh list
    } else {
      console.error('Error:', result.error);
    }
  };

  return (
    // Component JSX
  );
}
```

---

## Error Handling

All handlers return a consistent response format:
```javascript
{
  success: boolean,
  data?: any,
  message?: string,
  error?: string
}
```

Always check the `success` property before using response data:
```javascript
const response = await window.api.invoke('get-products');

if (response.success) {
  // Use response.data
} else {
  // Handle error: response.error
}
```

---

## Database Transactions

Some operations (create-sale, adjust-stock, delete-sale) use database transactions to ensure data consistency. These operations are atomic - either all changes are saved or none at all.

