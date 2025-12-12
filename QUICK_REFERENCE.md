# POS System Developer Quick Reference

## Database Schema Overview
```
┌─────────────────────────────────────────────────────────────────────┐
│                         CORE ENTITIES                               │
├─────────────────────────────────────────────────────────────────────┤
│ PRODUCTS                      │ CUSTOMERS                           │
│ ├─ SKU (unique)               │ ├─ Name                             │
│ ├─ Barcode (unique)           │ ├─ Email (unique)                   │
│ ├─ Category                   │ ├─ Phone                            │
│ ├─ Supplier                   │ ├─ Loyalty Points                   │
│ ├─ Price / Cost               │ └─ Total Purchases                  │
│ └─ Quantity                   │                                     │
├─────────────────────────────────────────────────────────────────────┤
│ SALES                         │ USERS                               │
│ ├─ Sale Number (unique)       │ ├─ Username (unique)                │
│ ├─ Customer Reference         │ ├─ Password Hash                    │
│ ├─ User Reference             │ ├─ Role (admin/manager/cashier)     │
│ ├─ Date & Time                │ ├─ Email (unique)                   │
│ ├─ Amount (tax calculated)    │ └─ Last Login                       │
│ └─ Payment Method             │                                     │
├─────────────────────────────────────────────────────────────────────┤
│ AUDIT & TRANSACTIONS                                                │
│ ├─ Inventory Transactions (all stock changes)                      │
│ ├─ Payment Transactions (payment method tracking)                  │
│ └─ Customer Discounts (loyalty discounts)                          │
└─────────────────────────────────────────────────────────────────────┘
```

## Most Common Operations

### Authentication
```javascript
// Login
await window.api.invoke('login', { username, password })
→ Returns: { user, message }

// Create User
await window.api.invoke('create-user', { username, password, fullName, role })
→ Returns: { userId }
```

### Sales
```javascript
// Create Sale (primary workflow)
await window.api.invoke('create-sale', {
  customerId, userId, items: [...], subtotal, tax, total, paymentMethod
})
→ Returns: { saleId, saleNumber }

// Get Sales Report
await window.api.invoke('get-sales-summary', { startDate, endDate })
→ Returns: { summary, byPaymentMethod, topProducts, topCustomers }
```

### Inventory
```javascript
// Get Products
await window.api.invoke('get-products', { search, categoryId, stockStatus })
→ Returns: { data: [...] }

// Adjust Stock
await window.api.invoke('adjust-stock', { productId, quantityChange, reason })
→ Returns: { success }

// Low Stock Alert
await window.api.invoke('get-low-stock-products')
→ Returns: { data: [...] }
```

### Categories & Suppliers
```javascript
// Manage Categories
await window.api.invoke('get-categories')
await window.api.invoke('create-category', { name, description })

// Manage Suppliers
await window.api.invoke('get-suppliers')
await window.api.invoke('create-supplier', { name, email, phone, address })
```

---

## IPC Handler Map (Quick Reference)

### Sales (5 handlers)
| Handler | Purpose |
|---------|---------|
| `create-sale` | Record new transaction |
| `get-sales` | Fetch sales with filters |
| `get-sale` | Single sale details |
| `get-sales-summary` | Analytics & reporting |
| `delete-sale` | Reverse transaction |

### Inventory (8 handlers)
| Handler | Purpose |
|---------|---------|
| `get-products` | List with status |
| `get-low-stock-products` | Reorder alerts |
| `create-product` | Add new product |
| `update-product` | Edit details |
| `adjust-stock` | Corrections |
| `get-inventory-history` | Audit trail |
| `get-inventory-valuation` | Report |
| `delete-product` | Soft/hard delete |

### Users (8 handlers)
| Handler | Purpose |
|---------|---------|
| `login` | Authenticate |
| `get-users` | List all |
| `create-user` | New operator |
| `update-user` | Edit info |
| `change-password` | Self service |
| `delete-user` | Deactivate |
| `get-user-stats` | Performance |
| `reset-password` | Admin function |

### Categories (4 handlers)
- `get-categories` → List all
- `create-category` → Add
- `update-category` → Edit
- `delete-category` → Remove

### Suppliers (5 handlers)
- `get-suppliers` → List all
- `create-supplier` → Add
- `update-supplier` → Edit
- `delete-supplier` → Remove
- `get-supplier-details` → With products

---

## Database Relationships
```
┌─────────────┐
│  Categories │──┐
└─────────────┘  │
                 │
┌─────────────┐  │      ┌──────────┐
│  Suppliers  │──┼──────│ Products │───┬─────────────┐
└─────────────┘  │      └──────────┘   │             │
                 │           ▲         │             │
                 └───────────┼─────────┘             │
                             │                       │
                        ┌────┴─────┐                │
                        │ Sale Items│◄──────────────┘
                        └────┬─────┘
                             │
                        ┌────▼──────┐
                        │   Sales   │
                        └────┬──────┘
                      ┌──────┼──────┐
                      │      │      │
                  ┌───▼─┐ ┌──▼──┐ ┌▼──────────────┐
                  │Users│ │Cust │ │Payment Trans  │
                  └─────┘ └─────┘ └───────────────┘
```

---

## Test Data (Seed)

**Default Users:**
- admin / admin123 (admin)
- manager / manager123 (manager)
- cashier1 / cashier123 (cashier)
- cashier2 / cashier123 (cashier)

**Sample Data:**
- 6 Categories
- 4 Suppliers
- 10 Products (PROD-001 to PROD-010)
- 5 Customers
- 3 Sample Sales

**Enable Seeding:**
```javascript
// In electron.js before app starts
const { seedDatabase } = require('./seeds');
if (process.env.NODE_ENV === 'development') {
  seedDatabase();
}
```

---

## Response Format (All Handlers)

```javascript
{
  success: boolean,      // Always check this first!
  data?: any,           // Payload (if success = true)
  message?: string,     // Human readable message
  error?: string        // Error description (if success = false)
}
```

**Usage Pattern:**
```javascript
const response = await window.api.invoke('some-handler', params);

if (response.success) {
  // Use response.data
  console.log(response.data);
} else {
  // Handle error
  console.error(response.error);
}
```

---

## Common Filters & Parameters

### Date Ranges
```javascript
{
  startDate: '2024-01-01',  // Format: YYYY-MM-DD
  endDate: '2024-01-31'
}
```

### Search & Filter
```javascript
{
  search: 'search text',           // Searches name, sku, email, etc.
  categoryId: 1,                   // Category filter
  supplierId: 2,                   // Supplier filter
  role: 'cashier',                 // User role filter
  stockStatus: 'low_stock',        // 'in_stock', 'low_stock', 'out_of_stock'
  paymentMethod: 'cash',           // 'cash' or 'card'
  paymentStatus: 'completed'       // 'completed', 'pending', etc.
}
```

---

## Common Calculations

### Sale Total with Tax
```javascript
const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
const tax = subtotal * 0.08;  // 8% tax
const total = subtotal + tax;
```

### Inventory Value
```javascript
const value = product.quantity * product.price;  // Retail value
const cost = product.quantity * product.cost;    // Cost value
const margin = ((price - cost) / price) * 100;   // Margin %
```

### Customer Loyalty Points
```javascript
const points = Math.floor(subtotal);  // 1 point per dollar
```

---

## File Organization

```
src/main/
├── database.js              (Schema & initialization)
├── ipc.js                   (Handler registration)
├── queryHelpers.js          (Helper functions)
├── seeds.js                 (Test data)
└── handlers/
    ├── salesHandlers.js
    ├── inventoryHandlers.js
    ├── customerHandlers.js
    ├── reportHandlers.js
    ├── userHandlers.js
    └── categorySupplierHandlers.js

docs/
├── DATABASE_SCHEMA.md
├── API_REFERENCE.md
├── FRONTEND_INTEGRATION.md
├── TESTING_GUIDE.md
├── IMPLEMENTATION_SUMMARY.md
└── QUICK_REFERENCE.md (this file)
```

---

## Performance Tips

1. **Use indexes** - SKU, barcode, email, username are indexed
2. **Batch operations** - Use transactions for multiple changes
3. **Filter early** - Use WHERE clauses instead of filtering in code
4. **Cache data** - Store categories, suppliers in UI state
5. **Lazy load** - Don't load all sales at startup
6. **Pagination** - Add LIMIT/OFFSET for large datasets

---

## Debugging Checklist

- [ ] Check `response.success` before accessing data
- [ ] Verify user ID is included in sales
- [ ] Ensure product exists before creating sale item
- [ ] Check email/username uniqueness for updates
- [ ] Verify customer exists before adding sale
- [ ] Check date format (YYYY-MM-DD) for ranges
- [ ] Look at seed data for field structure
- [ ] Enable DevTools with Ctrl+Shift+I

---

## Quick Snippets

### Check System Status
```javascript
// Get all stats
const users = await window.api.invoke('get-user-stats');
const valuation = await window.api.invoke('get-inventory-valuation');
const summary = await window.api.invoke('get-sales-summary', 
  { startDate: '2024-01-01', endDate: '2024-01-31' }
);
```

### Morning Checklist
```javascript
// Check low stock
const lowStock = await window.api.invoke('get-low-stock-products');
console.log('Items to reorder:', lowStock.data.length);

// Check sales from yesterday
const yesterday = new Date(Date.now() - 24*60*60*1000).toISOString().split('T')[0];
const sales = await window.api.invoke('get-sales', 
  { startDate: yesterday, endDate: yesterday }
);
console.log('Yesterday sales:', sales.data.length);
```

### End of Day Report
```javascript
const today = new Date().toISOString().split('T')[0];
const summary = await window.api.invoke('get-sales-summary', 
  { startDate: today, endDate: today }
);
console.log({
  transactions: summary.data.summary.total_transactions,
  revenue: summary.data.summary.total_revenue,
  tax: summary.data.summary.total_tax,
  customers: summary.data.summary.unique_customers
});
```

---

## Troubleshooting Commands

```javascript
// Test authentication
window.api.invoke('login', {username: 'admin', password: 'admin123'})

// Test database connection
window.api.invoke('get-categories').then(r => console.log(r.data?.length || 'Error'))

// Check product data
window.api.invoke('get-products').then(r => console.table(r.data))

// Verify users
window.api.invoke('get-users').then(r => console.table(r.data))

// Check low stock
window.api.invoke('get-low-stock-products').then(r => console.table(r.data))

// View recent sales
window.api.invoke('get-sales', {}).then(r => console.table(r.data.slice(0, 5)))
```

---

## Next: Frontend Integration

Once comfortable with IPC handlers, update React components:
1. Add `<AuthProvider>` wrapper in App.js
2. Create LoginModal component
3. Update Sales.js to pass `userId`
4. Add category/supplier dropdowns
5. Implement reports dashboards

See `FRONTEND_INTEGRATION.md` for detailed examples.

