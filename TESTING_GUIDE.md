# Testing Guide for POS System

## Quick Start with Seed Data

### 1. Initialize Database with Sample Data

In your main process (before starting the app), import and run the seed function:

```javascript
// In src/main/electron.js or similar
const { seedDatabase } = require('./seeds');

// Initialize database with seed data
if (process.env.NODE_ENV === 'development') {
  const { initializeDatabase } = require('./database');
  initializeDatabase();
  
  // Optional: Seed with test data
  seedDatabase();
  console.log('Database seeded with test data');
}
```

### 2. Test Data Overview

The seed function creates:
- **6 Categories**: Electronics, Clothing, Food, Home, Sports, Books
- **4 Suppliers**: TechCorp, FashionInc, GroceryPro, HomeGoods
- **10 Products**: PROD-001 through PROD-010
- **4 Users**: admin, manager, cashier1, cashier2
- **5 Customers**: John Doe, Jane Smith, Bob Johnson, Alice Williams, Charlie Brown
- **3 Sample Sales**: With various items and payments

### 3. Default Test Credentials

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | admin |
| manager | manager123 | manager |
| cashier1 | cashier123 | cashier |
| cashier2 | cashier123 | cashier |

---

## Testing Workflows

### Test Scenario 1: Complete Sales Transaction

```javascript
// Step 1: User logs in
const loginRes = await window.api.invoke('login', {
  username: 'cashier1',
  password: 'cashier123'
});
console.assert(loginRes.success === true, 'Login should succeed');
console.log('User:', loginRes.user.full_name);

// Step 2: Get products
const productsRes = await window.api.invoke('get-products');
console.assert(productsRes.success === true, 'Get products should succeed');
console.assert(productsRes.data.length > 0, 'Should have products');

// Step 3: Get customers
const customersRes = await window.api.invoke('get-customers');
console.assert(customersRes.success === true, 'Get customers should succeed');

// Step 4: Create sale
const saleRes = await window.api.invoke('create-sale', {
  customerId: customersRes.data[0].id,
  userId: loginRes.user.id,
  items: [
    {
      productId: productsRes.data[0].id,
      quantity: 2,
      unitPrice: productsRes.data[0].price,
      discountPercent: 0,
      discountAmount: 0,
      taxAmount: 0,
      lineTotal: productsRes.data[0].price * 2
    },
    {
      productId: productsRes.data[1].id,
      quantity: 1,
      unitPrice: productsRes.data[1].price,
      discountPercent: 0,
      discountAmount: 0,
      taxAmount: 0,
      lineTotal: productsRes.data[1].price
    }
  ],
  subtotal: (productsRes.data[0].price * 2) + productsRes.data[1].price,
  taxAmount: ((productsRes.data[0].price * 2) + productsRes.data[1].price) * 0.08,
  discountAmount: 0,
  totalAmount: ((productsRes.data[0].price * 2) + productsRes.data[1].price) * 1.08,
  paymentMethod: 'card',
  paymentStatus: 'completed'
});

console.assert(saleRes.success === true, 'Sale should be created');
console.log('Sale created:', saleRes.saleNumber);

// Step 5: Verify sale was created
const getSaleRes = await window.api.invoke('get-sale', saleRes.saleId);
console.assert(getSaleRes.success === true, 'Should retrieve sale');
console.assert(getSaleRes.data.items.length === 2, 'Should have 2 items');
console.log('Sale verification passed');
```

### Test Scenario 2: Inventory Management

```javascript
// Get low stock products
const lowStockRes = await window.api.invoke('get-low-stock-products');
console.assert(lowStockRes.success === true, 'Should get low stock products');

// Adjust stock for a product
const adjustRes = await window.api.invoke('adjust-stock', {
  productId: 1,
  quantityChange: 50,
  reason: 'Stock received from supplier'
});
console.assert(adjustRes.success === true, 'Stock adjustment should succeed');

// View inventory history
const historyRes = await window.api.invoke('get-inventory-history', 1);
console.assert(historyRes.success === true, 'Should get inventory history');
console.assert(historyRes.data.length > 0, 'Should have transactions');
console.log('Total transactions:', historyRes.data.length);

// Get inventory valuation
const valuationRes = await window.api.invoke('get-inventory-valuation');
console.assert(valuationRes.success === true, 'Should get valuation');
console.log('Total inventory value:', valuationRes.data.summary.total_retail_value);
```

### Test Scenario 3: User Management

```javascript
// Get all users
const usersRes = await window.api.invoke('get-users');
console.assert(usersRes.success === true, 'Should get users');
console.assert(usersRes.data.length >= 4, 'Should have at least 4 test users');

// Create new user
const newUserRes = await window.api.invoke('create-user', {
  username: 'testcashier',
  password: 'test123456',
  fullName: 'Test Cashier',
  email: 'test@pos.local',
  role: 'cashier'
});
console.assert(newUserRes.success === true, 'Should create user');

// Test login with new user
const testLoginRes = await window.api.invoke('login', {
  username: 'testcashier',
  password: 'test123456'
});
console.assert(testLoginRes.success === true, 'New user should login');

// Get user statistics
const statsRes = await window.api.invoke('get-user-stats');
console.assert(statsRes.success === true, 'Should get user stats');
statsRes.data.forEach(user => {
  console.log(`${user.full_name}: ${user.sales_count} sales`);
});
```

### Test Scenario 4: Category & Supplier Management

```javascript
// Get categories
const categoriesRes = await window.api.invoke('get-categories');
console.assert(categoriesRes.success === true, 'Should get categories');
console.assert(categoriesRes.data.length > 0, 'Should have categories');

// Create new category
const newCatRes = await window.api.invoke('create-category', {
  name: 'Test Category',
  description: 'Test category for validation'
});
console.assert(newCatRes.success === true, 'Should create category');

// Get suppliers
const suppliersRes = await window.api.invoke('get-suppliers');
console.assert(suppliersRes.success === true, 'Should get suppliers');

// Create new supplier
const newSupplierRes = await window.api.invoke('create-supplier', {
  name: 'Test Supplier',
  email: 'supplier@test.com',
  phone: '555-0123',
  address: '123 Test St'
});
console.assert(newSupplierRes.success === true, 'Should create supplier');

// Get supplier details
const supplierDetailRes = await window.api.invoke('get-supplier-details', newSupplierRes.supplierId);
console.assert(supplierDetailRes.success === true, 'Should get supplier details');
```

### Test Scenario 5: Product Management

```javascript
// Get categories first
const categoriesRes = await window.api.invoke('get-categories');
const categoryId = categoriesRes.data[0]?.id;

// Get suppliers first
const suppliersRes = await window.api.invoke('get-suppliers');
const supplierId = suppliersRes.data[0]?.id;

// Create new product
const newProductRes = await window.api.invoke('create-product', {
  sku: 'TEST-SKU-001',
  barcode: 'TEST-BARCODE-001',
  name: 'Test Product',
  description: 'Test product for validation',
  categoryId: categoryId,
  supplierId: supplierId,
  price: 29.99,
  cost: 15.00,
  quantity: 100,
  reorderLevel: 20
});
console.assert(newProductRes.success === true, 'Should create product');

// Verify product was created
const productsRes = await window.api.invoke('get-products', {
  search: 'TEST-SKU-001'
});
console.assert(productsRes.data.length > 0, 'Should find created product');

// Update product
const updateRes = await window.api.invoke('update-product', newProductRes.productId, {
  name: 'Updated Test Product',
  price: 34.99,
  quantity: 80
});
console.assert(updateRes.success === true, 'Should update product');
```

### Test Scenario 6: Sales Reports

```javascript
// Get sales summary for last 30 days
const today = new Date();
const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

const summaryRes = await window.api.invoke('get-sales-summary', {
  startDate: thirtyDaysAgo.toISOString().split('T')[0],
  endDate: today.toISOString().split('T')[0]
});

console.assert(summaryRes.success === true, 'Should get sales summary');
console.log('Summary Data:', {
  totalTransactions: summaryRes.data.summary.total_transactions,
  totalRevenue: summaryRes.data.summary.total_revenue,
  totalTax: summaryRes.data.summary.total_tax,
  uniqueCustomers: summaryRes.data.summary.unique_customers
});

console.log('Payment Methods:', summaryRes.data.byPaymentMethod);
console.log('Top 3 Products:', summaryRes.data.topProducts.slice(0, 3));
console.log('Top 3 Customers:', summaryRes.data.topCustomers.slice(0, 3));
```

---

## Automated Testing Script

Create `tests/pos-system.test.js`:

```javascript
/**
 * Comprehensive POS System Test Suite
 * Run in browser console or with Electron DevTools
 */

class POSTestSuite {
  constructor() {
    this.passedTests = 0;
    this.failedTests = 0;
    this.testResults = [];
  }

  async runAllTests() {
    console.log('🧪 Starting POS System Test Suite...\n');

    await this.testAuthentication();
    await this.testSales();
    await this.testInventory();
    await this.testUsers();
    await this.testCategories();
    await this.testSuppliers();

    this.printSummary();
  }

  async testAuthentication() {
    console.log('📝 Testing Authentication...');

    // Valid login
    const validLogin = await window.api.invoke('login', {
      username: 'cashier1',
      password: 'cashier123'
    });
    this.assert(validLogin.success === true, 'Valid login should succeed');
    this.assert(validLogin.user.id > 0, 'User should have ID');

    // Invalid login
    const invalidLogin = await window.api.invoke('login', {
      username: 'admin',
      password: 'wrongpassword'
    });
    this.assert(invalidLogin.success === false, 'Invalid login should fail');

    console.log('✅ Authentication tests passed\n');
  }

  async testSales() {
    console.log('💰 Testing Sales...');

    // Get products
    const productsRes = await window.api.invoke('get-products');
    this.assert(productsRes.success === true, 'Should get products');

    // Get customers
    const customersRes = await window.api.invoke('get-customers');
    this.assert(customersRes.success === true, 'Should get customers');

    // Create sale
    const saleRes = await window.api.invoke('create-sale', {
      customerId: customersRes.data[0]?.id,
      userId: 1,
      items: [{
        productId: productsRes.data[0].id,
        quantity: 1,
        unitPrice: 25.00,
        lineTotal: 25.00
      }],
      subtotal: 25.00,
      taxAmount: 2.00,
      discountAmount: 0,
      totalAmount: 27.00,
      paymentMethod: 'cash'
    });
    this.assert(saleRes.success === true, 'Should create sale');

    console.log('✅ Sales tests passed\n');
  }

  async testInventory() {
    console.log('📦 Testing Inventory...');

    // Get products
    const productsRes = await window.api.invoke('get-products');
    this.assert(productsRes.success === true, 'Should get products');

    // Adjust stock
    const adjustRes = await window.api.invoke('adjust-stock', {
      productId: productsRes.data[0].id,
      quantityChange: 10,
      reason: 'Test adjustment'
    });
    this.assert(adjustRes.success === true, 'Should adjust stock');

    // Get inventory history
    const historyRes = await window.api.invoke('get-inventory-history', productsRes.data[0].id);
    this.assert(historyRes.success === true, 'Should get inventory history');

    console.log('✅ Inventory tests passed\n');
  }

  async testUsers() {
    console.log('👥 Testing Users...');

    const usersRes = await window.api.invoke('get-users');
    this.assert(usersRes.success === true, 'Should get users');
    this.assert(usersRes.data.length > 0, 'Should have users');

    console.log('✅ User tests passed\n');
  }

  async testCategories() {
    console.log('🏷️ Testing Categories...');

    const categoriesRes = await window.api.invoke('get-categories');
    this.assert(categoriesRes.success === true, 'Should get categories');

    console.log('✅ Category tests passed\n');
  }

  async testSuppliers() {
    console.log('🤝 Testing Suppliers...');

    const suppliersRes = await window.api.invoke('get-suppliers');
    this.assert(suppliersRes.success === true, 'Should get suppliers');

    console.log('✅ Supplier tests passed\n');
  }

  assert(condition, message) {
    if (condition) {
      this.passedTests++;
      console.log(`✓ ${message}`);
    } else {
      this.failedTests++;
      console.error(`✗ ${message}`);
    }
  }

  printSummary() {
    const total = this.passedTests + this.failedTests;
    console.log('\n' + '='.repeat(50));
    console.log(`📊 Test Summary:`);
    console.log(`Total: ${total} | Passed: ${this.passedTests} | Failed: ${this.failedTests}`);
    console.log(`Success Rate: ${((this.passedTests / total) * 100).toFixed(2)}%`);
  }
}

// Run tests
const testSuite = new POSTestSuite();
testSuite.runAllTests();
```

---

## Performance Testing

### Database Query Performance

```javascript
// Test query performance
const testQueryPerformance = async () => {
  const iterations = 100;

  // Test get-products
  console.time('get-products (100 iterations)');
  for (let i = 0; i < iterations; i++) {
    await window.api.invoke('get-products');
  }
  console.timeEnd('get-products (100 iterations)');

  // Test get-sales
  console.time('get-sales (100 iterations)');
  for (let i = 0; i < iterations; i++) {
    await window.api.invoke('get-sales', { limit: 50 });
  }
  console.timeEnd('get-sales (100 iterations)');
};

testQueryPerformance();
```

---

## Troubleshooting Tests

### Common Issues

| Issue | Solution |
|-------|----------|
| `UNIQUE constraint failed: products.sku` | SKU already exists, use unique SKU |
| `Foreign key constraint failed` | Referenced record doesn't exist |
| `Login fails` | Check username/password spelling |
| `Null reference error` | Check response.success before accessing data |

### Debug Mode

Enable detailed logging in handlers:

```javascript
// Add to any handler
if (process.env.DEBUG_POS === 'true') {
  console.log('Handler called:', event);
  console.log('Params:', data);
}
```

---

## Continuous Integration

To integrate with CI/CD:

```bash
# Run tests with Electron
npx electron tests/pos-system.test.js --headless

# Or with custom test runner
npm run test:integration
```

