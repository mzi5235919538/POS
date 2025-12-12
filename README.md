# POS System - Point of Sale Application

A modern, professional Point of Sale (POS) system built with **Electron.js**, **React**, and **SQLite** for Windows desktops.

## Features

✅ **Point of Sale (Sales Module)**
- Fast product selection and cart management
- Real-time calculation of subtotal, tax, and total
- Multiple payment methods (Cash, Card)
- Customer selection for personalized transactions
- Transaction history and receipts

✅ **Inventory Management**
- Add and manage products with SKU tracking
- Real-time stock quantity monitoring
- Low stock alerts and reorder level management
- Product categorization
- Cost and pricing management

✅ **Customer Management**
- Maintain customer database
- Track customer contact information
- Customer type classification (Retail, Wholesale, Corporate)
- Total purchase history per customer
- Quick customer search and filtering

✅ **Reports & Analytics**
- Daily sales summaries with revenue tracking
- Payment method breakdown
- Top-selling products analysis
- Inventory valuation reports
- Low stock item tracking
- Out-of-stock monitoring

✅ **User Interface**
- Modern, responsive design using Tailwind CSS
- Intuitive navigation with sidebar menu
- Professional UI similar to industry-standard POS systems
- Real-time data updates
- Modal dialogs for data entry

## Project Structure

```
POS/
├── public/
│   ├── electron.js          # Main Electron process
│   ├── preload.js           # Preload script for IPC
│   └── index.html           # HTML template
├── src/
│   ├── main/
│   │   ├── database.js      # SQLite database setup
│   │   ├── ipc.js           # IPC handlers registration
│   │   └── handlers/
│   │       ├── salesHandlers.js      # Sales operations
│   │       ├── inventoryHandlers.js  # Inventory operations
│   │       ├── customerHandlers.js   # Customer operations
│   │       └── reportHandlers.js     # Report generation
│   ├── components/
│   │   ├── Sidebar.js       # Navigation sidebar
│   │   ├── SaleModal.js     # Product selection modal
│   │   ├── ProductModal.js  # Product creation form
│   │   └── CustomerModal.js # Customer creation form
│   ├── pages/
│   │   ├── Sales.js         # POS interface
│   │   ├── Inventory.js     # Inventory management
│   │   ├── Customers.js     # Customer management
│   │   └── Reports.js       # Analytics and reports
│   ├── App.js               # Main React app
│   ├── index.js             # React entry point
│   └── index.css            # Global styles
├── package.json             # Dependencies and scripts
├── tailwind.config.js       # Tailwind CSS configuration
├── postcss.config.js        # PostCSS configuration
└── .gitignore               # Git ignore rules
```

## Database Schema

### Products Table
- SKU (Unique identifier)
- Name, Description, Category
- Price, Cost
- Quantity, Reorder Level
- Timestamps

### Customers Table
- Name, Email, Phone
- Address, City, State, Postal Code
- Customer Type (retail/wholesale/corporate)
- Total Purchases tracking
- Timestamps

### Sales Table
- Sale Number (unique)
- Customer Reference
- Total Amount, Tax, Discount
- Payment Method
- Status
- Notes
- Timestamps

### Sale Items Table
- Sale Reference
- Product Reference
- Quantity, Unit Price
- Discount Percentage
- Line Total

## Installation & Setup

### Prerequisites
- Node.js 14+ 
- npm or yarn
- Windows OS

### Steps

1. **Navigate to the project folder:**
   ```bash
   cd "d:\Codes\POS"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development mode:**
   ```bash
   npm start
   ```
   
   This will:
   - Start the React development server on `http://localhost:3000`
   - Launch the Electron app window
   - Open DevTools for debugging

4. **Build for production:**
   ```bash
   npm run electron-build
   ```
   
   This creates:
   - Optimized build in `build/` folder
   - Windows installer via NSIS
   - Portable executable

## Available Scripts

```bash
npm start                 # Start development (Electron + React)
npm run react-start      # Start React development server only
npm run electron-start   # Start Electron app
npm run electron-build   # Build production executable
npm run build            # Build React app
npm test                 # Run tests
```

## How to Use

### Point of Sale (Sales Module)
1. Click "Point of Sale" in the sidebar
2. Click "Select Products" to add items to cart
3. Search for products and select quantity
4. Customer selection is optional
5. Review order summary on the right
6. Choose payment method (Cash or Card)
7. Transaction is recorded

### Inventory Management
1. Click "Inventory" in the sidebar
2. View all products with stock levels
3. Click "Add Product" to create new items
4. Filter by category or search by name
5. Low stock and out-of-stock items are highlighted
6. Delete products (only if not sold)

### Customer Management
1. Click "Customers" in the sidebar
2. View all registered customers
3. Click "Add Customer" to register new customer
4. Search customers by name, email, or phone
5. Track total purchases per customer
6. Delete customers (only if no sales history)

### Reports & Analytics
1. Click "Reports" in the sidebar
2. Select date range for analysis
3. View:
   - Total revenue and transaction count
   - Average transaction value
   - Payment method breakdown
   - Top-selling products
   - Inventory valuation
   - Low stock alerts

## Database Storage

- Database file: `%APPDATA%\pos-system\pos-system.db`
- SQLite database with WAL mode enabled
- Automatic schema creation on first launch
- Data persists between sessions

## Technology Stack

- **Frontend**: React 18.2
- **Styling**: Tailwind CSS 3.3
- **Desktop**: Electron 27
- **Database**: SQLite3 / better-sqlite3
- **UI Components**: Lucide React Icons
- **Build Tools**: React Scripts, Electron Builder

## Features in Development

- [ ] Multi-location support
- [ ] User authentication & roles
- [ ] Barcode scanning
- [ ] Receipt printing
- [ ] Email notifications
- [ ] Data export (PDF, CSV)
- [ ] Discount codes and promotions
- [ ] Advanced analytics
- [ ] Cloud backup integration
- [ ] Mobile companion app

## Configuration

### Tailwind CSS
- Located in `tailwind.config.js`
- Customizable colors and themes
- Includes button and badge utilities

### Database
- Configure in `src/main/database.js`
- Modify tax rate in `src/pages/Sales.js` (currently 8%)
- Adjust table schemas as needed

## Troubleshooting

### Port 3000 already in use
```bash
# Kill the process using port 3000 or change the port in .env
```

### Database locked error
- Close all instances of the app
- Delete `pos-system.db-wal` files in `%APPDATA%\pos-system\`

### Electron app won't start
```bash
# Clear node_modules and reinstall
rm -r node_modules
npm install
npm start
```

## License

MIT - Feel free to use and modify

## Support

For issues or feature requests, contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: December 2025
