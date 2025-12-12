# POS System Database Schema Documentation

## Overview

The POS system uses SQLite3 with a normalized relational database design. The schema includes 10 core tables, supporting tables, comprehensive indexes, and useful views for common operations.

---

## Database Tables

### 1. **Categories**
Product categorization for organization and filtering.

```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| name | TEXT | NOT NULL, UNIQUE | Category name |
| description | TEXT | | Optional details |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | DEFAULT NOW | Last update timestamp |

---

### 2. **Suppliers**
Vendor/supplier information for product sourcing.

```sql
CREATE TABLE suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| name | TEXT | NOT NULL, UNIQUE | Supplier name |
| contact_person | TEXT | | Primary contact |
| email | TEXT | | Email address |
| phone | TEXT | | Phone number |
| address | TEXT | | Street address |
| city | TEXT | | City |
| state | TEXT | | State/Province |
| postal_code | TEXT | | ZIP/Postal code |
| country | TEXT | | Country |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | DEFAULT NOW | Last update timestamp |

---

### 3. **Products**
Core product inventory with comprehensive tracking.

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  barcode TEXT UNIQUE,
  description TEXT,
  category_id INTEGER,
  supplier_id INTEGER,
  price REAL NOT NULL CHECK(price >= 0),
  cost REAL CHECK(cost >= 0),
  quantity INTEGER DEFAULT 0,
  reorder_level INTEGER DEFAULT 10,
  image_path TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
)
```

| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| name | TEXT | NOT NULL | Product name |
| sku | TEXT | NOT NULL, UNIQUE | Stock keeping unit |
| barcode | TEXT | UNIQUE | Barcode number |
| description | TEXT | | Product details |
| category_id | INTEGER | FK → categories | Category reference |
| supplier_id | INTEGER | FK → suppliers | Supplier reference |
| price | REAL | NOT NULL, ≥0 | Selling price |
| cost | REAL | ≥0 | Acquisition cost |
| quantity | INTEGER | DEFAULT 0 | Current stock |
| reorder_level | INTEGER | DEFAULT 10 | Minimum stock alert |
| image_path | TEXT | | Product image location |
| is_active | INTEGER | DEFAULT 1 | Active/inactive flag |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | DEFAULT NOW | Last update timestamp |

**Indexes:**
- idx_products_sku
- idx_products_barcode
- idx_products_category_id
- idx_products_supplier_id
- idx_products_created_at
- idx_products_is_active

---

### 4. **Customers**
Customer database with loyalty and purchase tracking.

```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT,
  loyalty_points INTEGER DEFAULT 0,
  total_purchases REAL DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| name | TEXT | NOT NULL | Customer name |
| email | TEXT | UNIQUE | Email address |
| phone | TEXT | | Phone number |
| address | TEXT | | Street address |
| city | TEXT | | City |
| state | TEXT | | State/Province |
| postal_code | TEXT | | ZIP/Postal code |
| country | TEXT | | Country |
| loyalty_points | INTEGER | DEFAULT 0 | Reward points |
| total_purchases | REAL | DEFAULT 0 | Lifetime purchases |
| is_active | INTEGER | DEFAULT 1 | Active/inactive flag |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | DEFAULT NOW | Last update timestamp |

**Indexes:**
- idx_customers_email
- idx_customers_phone
- idx_customers_created_at
- idx_customers_is_active

---

### 5. **Users**
POS system operators with role-based access.

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  role TEXT DEFAULT 'cashier',
  is_active INTEGER DEFAULT 1,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| username | TEXT | NOT NULL, UNIQUE | Login username |
| password_hash | TEXT | NOT NULL | Hashed password |
| full_name | TEXT | NOT NULL | Display name |
| email | TEXT | UNIQUE | Email address |
| role | TEXT | DEFAULT 'cashier' | User role (cashier, manager, admin) |
| is_active | INTEGER | DEFAULT 1 | Active/inactive flag |
| last_login | DATETIME | | Last login timestamp |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | DEFAULT NOW | Last update timestamp |

**Indexes:**
- idx_users_username
- idx_users_email
- idx_users_role
- idx_users_is_active

---

### 6. **Sales**
Transaction records with comprehensive tracking.

```sql
CREATE TABLE sales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_number TEXT NOT NULL UNIQUE,
  customer_id INTEGER,
  user_id INTEGER NOT NULL,
  subtotal REAL DEFAULT 0,
  tax REAL DEFAULT 0,
  discount REAL DEFAULT 0,
  total_amount REAL NOT NULL CHECK(total_amount >= 0),
  payment_method TEXT DEFAULT 'cash',
  payment_status TEXT DEFAULT 'completed',
  notes TEXT,
  sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
)
```

| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| sale_number | TEXT | NOT NULL, UNIQUE | Receipt number |
| customer_id | INTEGER | FK → customers | Customer reference (optional) |
| user_id | INTEGER | NOT NULL, FK → users | Operator reference |
| subtotal | REAL | DEFAULT 0 | Before tax/discount |
| tax | REAL | DEFAULT 0 | Tax amount |
| discount | REAL | DEFAULT 0 | Total discount |
| total_amount | REAL | NOT NULL, ≥0 | Final amount |
| payment_method | TEXT | DEFAULT 'cash' | Payment type |
| payment_status | TEXT | DEFAULT 'completed' | Payment status |
| notes | TEXT | | Additional notes |
| sale_date | DATETIME | DEFAULT NOW | Transaction timestamp |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | DEFAULT NOW | Last update timestamp |

**Indexes:**
- idx_sales_sale_number
- idx_sales_customer_id
- idx_sales_user_id
- idx_sales_sale_date
- idx_sales_created_at
- idx_sales_payment_method
- idx_sales_payment_status

---

### 7. **Sale_Items**
Individual line items for each transaction.

```sql
CREATE TABLE sale_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK(quantity > 0),
  unit_price REAL NOT NULL CHECK(unit_price >= 0),
  subtotal REAL NOT NULL CHECK(subtotal >= 0),
  discount_percent REAL DEFAULT 0 CHECK(discount_percent >= 0 AND discount_percent <= 100),
  discount_amount REAL DEFAULT 0,
  tax_amount REAL DEFAULT 0,
  line_total REAL NOT NULL CHECK(line_total >= 0),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
)
```

| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| sale_id | INTEGER | NOT NULL, FK → sales | Parent sale reference |
| product_id | INTEGER | NOT NULL, FK → products | Product reference |
| quantity | INTEGER | NOT NULL, >0 | Item quantity |
| unit_price | REAL | NOT NULL, ≥0 | Price per unit |
| subtotal | REAL | NOT NULL, ≥0 | Quantity × unit_price |
| discount_percent | REAL | 0-100 | Discount percentage |
| discount_amount | REAL | | Discount value |
| tax_amount | REAL | | Item tax |
| line_total | REAL | NOT NULL, ≥0 | Final line total |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |

**Indexes:**
- idx_sale_items_sale_id
- idx_sale_items_product_id

---

### 8. **Inventory_Transactions**
Audit trail for all inventory changes.

```sql
CREATE TABLE inventory_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  transaction_type TEXT NOT NULL,
  quantity_change INTEGER NOT NULL,
  reference_id INTEGER,
  reference_type TEXT,
  notes TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
)
```

| Column | Type | Purpose |
|--------|------|---------|
| id | INTEGER | Unique identifier |
| product_id | INTEGER | Product reference |
| transaction_type | TEXT | Type (sale, adjustment, return, restock) |
| quantity_change | INTEGER | Amount added/removed |
| reference_id | INTEGER | Related record ID |
| reference_type | TEXT | Reference type (sale_id, etc.) |
| notes | TEXT | Additional notes |
| user_id | INTEGER | Operator reference |
| created_at | DATETIME | Creation timestamp |

**Indexes:**
- idx_inventory_transactions_product_id
- idx_inventory_transactions_created_at

---

### 9. **Payment_Transactions**
Detailed payment records.

```sql
CREATE TABLE payment_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount >= 0),
  reference_number TEXT,
  status TEXT DEFAULT 'completed',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
)
```

| Column | Type | Purpose |
|--------|------|---------|
| id | INTEGER | Unique identifier |
| sale_id | INTEGER | Sale reference |
| payment_method | TEXT | Method type |
| amount | REAL | Payment amount |
| reference_number | TEXT | Transaction reference |
| status | TEXT | Payment status |
| created_at | DATETIME | Creation timestamp |

**Indexes:**
- idx_payment_transactions_sale_id
- idx_payment_transactions_created_at

---

### 10. **Customer_Discounts**
Loyalty programs and customer-specific discounts.

```sql
CREATE TABLE customer_discounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  discount_type TEXT,
  discount_value REAL,
  is_percentage INTEGER DEFAULT 0,
  valid_from DATETIME,
  valid_until DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
)
```

| Column | Type | Purpose |
|--------|------|---------|
| id | INTEGER | Unique identifier |
| customer_id | INTEGER | Customer reference |
| discount_type | TEXT | Discount category |
| discount_value | REAL | Discount amount/percent |
| is_percentage | INTEGER | 1 if percentage, 0 if fixed |
| valid_from | DATETIME | Start date |
| valid_until | DATETIME | End date |
| created_at | DATETIME | Creation timestamp |

---

## Database Views

### 1. v_sales_details
Detailed view combining sales with customer and operator information.

```sql
SELECT 
  sale_number,
  sale_date,
  total_amount,
  customer_name,
  user_name,
  item_count,
  total_quantity
FROM v_sales_details
```

**Use Cases:**
- Sales reports
- Receipt information
- Customer purchase details

---

### 2. v_low_stock_products
Products that need reordering.

```sql
SELECT 
  name,
  sku,
  quantity,
  reorder_level,
  category,
  supplier_name
FROM v_low_stock_products
WHERE quantity <= reorder_level
```

**Use Cases:**
- Inventory alerts
- Reorder reports
- Stock management

---

### 3. v_daily_sales_summary
Daily business metrics.

```sql
SELECT 
  sale_date,
  transaction_count,
  daily_revenue,
  daily_tax,
  daily_discount,
  avg_transaction,
  unique_customers
FROM v_daily_sales_summary
```

**Use Cases:**
- Daily reports
- Revenue tracking
- Business analytics

---

### 4. v_customer_purchase_history
Customer lifetime value and behavior.

```sql
SELECT 
  name,
  purchase_count,
  total_spent,
  last_purchase_date,
  avg_purchase
FROM v_customer_purchase_history
```

**Use Cases:**
- Customer analysis
- Loyalty programs
- Marketing insights

---

### 5. v_product_sales_analysis
Product performance metrics.

```sql
SELECT 
  name,
  sku,
  times_sold,
  total_qty_sold,
  total_revenue,
  avg_selling_price,
  gross_profit
FROM v_product_sales_analysis
```

**Use Cases:**
- Sales analysis
- Profitability tracking
- Inventory decisions

---

## Relationships

### Foreign Key Relationships

```
products
  ├── references categories (category_id)
  └── references suppliers (supplier_id)

sales
  ├── references customers (customer_id)
  └── references users (user_id)

sale_items
  ├── references sales (sale_id) [CASCADE DELETE]
  └── references products (product_id)

inventory_transactions
  ├── references products (product_id)
  └── references users (user_id)

payment_transactions
  └── references sales (sale_id) [CASCADE DELETE]

customer_discounts
  └── references customers (customer_id)
```

---

## Indexes Summary

| Table | Indexes | Purpose |
|-------|---------|---------|
| products | 6 | Fast lookups by SKU, barcode, category, supplier |
| customers | 4 | Fast lookups by email, phone, creation date |
| users | 4 | Fast lookups by username, email, role |
| sales | 7 | Fast lookups by number, customer, user, date, status |
| sale_items | 2 | Fast lookups by sale_id and product_id |
| inventory_transactions | 2 | Fast lookups by product and date |
| payment_transactions | 2 | Fast lookups by sale and date |

---

## Database Configuration

### Pragma Settings

```javascript
// Foreign key support
PRAGMA foreign_keys = ON

// Write-ahead logging for concurrency
PRAGMA journal_mode = WAL

// Automatic vacuum
PRAGMA auto_vacuum = 2
```

---

## Sample Queries

### Get Daily Sales Summary
```sql
SELECT * FROM v_daily_sales_summary
WHERE sale_date = DATE('now')
ORDER BY sale_date DESC;
```

### Find Low Stock Products
```sql
SELECT * FROM v_low_stock_products
ORDER BY quantity ASC;
```

### Customer Purchase History
```sql
SELECT * FROM v_customer_purchase_history
WHERE purchase_count > 0
ORDER BY total_spent DESC;
```

### Product Sales Analysis
```sql
SELECT name, sku, total_revenue, gross_profit
FROM v_product_sales_analysis
ORDER BY total_revenue DESC
LIMIT 10;
```

### Recent Transactions
```sql
SELECT 
  s.sale_number,
  s.total_amount,
  c.name as customer,
  s.payment_method,
  COUNT(si.id) as items
FROM sales s
LEFT JOIN customers c ON s.customer_id = c.id
LEFT JOIN sale_items si ON s.id = si.sale_id
WHERE DATE(s.sale_date) = DATE('now')
GROUP BY s.id
ORDER BY s.sale_date DESC;
```

---

## Database Initialization

The database is initialized automatically when the application starts:

```javascript
const { initializeDatabase } = require('./database');

// Called during app startup
await initializeDatabase();
```

The initialization:
1. Creates the database file if it doesn't exist
2. Creates all tables with proper relationships
3. Creates all indexes for performance
4. Creates all views for reporting
5. Enables foreign key constraints
6. Enables WAL mode for concurrency

---

## Performance Optimization

### Indexes Strategy
- All foreign keys have indexes
- Frequently searched fields indexed (SKU, email, phone)
- Date fields indexed for range queries
- Status/type fields indexed for filtering

### Query Optimization Tips
1. Use indexed columns in WHERE clauses
2. Use views for complex reports
3. Limit results with LIMIT/OFFSET for pagination
4. Use DATE() for date comparisons
5. Batch operations when possible

---

## Backup Recommendations

- **Frequency**: Daily backups recommended
- **Location**: Separate from application directory
- **Format**: SQLite database file (.db)
- **WAL Files**: Include `-wal` and `-shm` files in backups

---

## Migration Path

To modify schema in production:
1. Create migration script
2. Backup database
3. Execute ALTER TABLE statements
4. Test thoroughly
5. Deploy to users

Example migration structure:
```javascript
// migrations/001_initial_schema.js
// migrations/002_add_loyalty_points.js
// migrations/003_add_inventory_tracking.js
```

---

**Database Version**: 1.0  
**Created**: December 2025  
**Status**: Production Ready
