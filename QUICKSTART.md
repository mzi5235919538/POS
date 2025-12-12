# Quick Start Guide - POS System

## First Time Setup

### 1. Install Dependencies
```bash
cd d:\Codes\POS
npm install
```

**This will install:**
- React and React DOM
- Electron desktop framework
- SQLite database driver
- Tailwind CSS styling
- UI icon library

### 2. Start Development
```bash
npm start
```

**Expected output:**
- React dev server starts on `http://localhost:3000`
- Electron window opens automatically
- DevTools visible for debugging
- Database created at `C:\Users\YourUsername\AppData\Roaming\pos-system\pos-system.db`

### 3. Default Features Ready to Use

#### Sales (Point of Sale)
✓ Add products to cart  
✓ Calculate subtotal, tax, total  
✓ Process cash or card payments  
✓ Customer association (optional)  

#### Inventory
✓ Add new products  
✓ Track stock levels  
✓ Low stock alerts  
✓ Search and filter by category  

#### Customers
✓ Register customers  
✓ Store contact info  
✓ Track purchase history  
✓ Quick search  

#### Reports
✓ Daily sales summaries  
✓ Payment method breakdown  
✓ Top-selling products  
✓ Inventory valuation  
✓ Low stock tracking  

## Common Tasks

### Add Your First Product
1. Click "Inventory" in sidebar
2. Click "Add Product"
3. Fill in:
   - SKU: `PROD001`
   - Name: `Product Name`
   - Price: `10.00`
   - Category: `Category Name`
   - Quantity: `100`
4. Click "Create Product"

### Make Your First Sale
1. Click "Point of Sale" in sidebar
2. Click "Select Products"
3. Search and select products
4. Adjust quantities
5. Click "Add"
6. Choose "Pay with Cash" or "Pay with Card"
7. Transaction complete!

### Add a Customer
1. Click "Customers" in sidebar
2. Click "Add Customer"
3. Fill name and contact info
4. Select customer type
5. Click "Create Customer"

### Check Reports
1. Click "Reports" in sidebar
2. Select date range
3. View:
   - Total revenue
   - Top products
   - Stock levels
   - Low inventory alerts

## Troubleshooting

### Blank React screen?
- Wait 10 seconds for dev server to compile
- Check Node.js is installed: `node --version`
- Check npm: `npm --version`

### Can't start app?
```bash
# Clear and reinstall
rmdir /s /q node_modules
npm install
npm start
```

### Database errors?
- Close all app instances
- Delete `AppData\Roaming\pos-system\pos-system.db`
- Restart app

### Port 3000 in use?
- Kill process: `netstat -ano | findstr :3000` then `taskkill /PID <PID>`
- Or modify in code

## Key Files to Know

| File | Purpose |
|------|---------|
| `src/pages/Sales.js` | Point of Sale interface |
| `src/pages/Inventory.js` | Product management |
| `src/pages/Customers.js` | Customer management |
| `src/pages/Reports.js` | Analytics |
| `src/main/database.js` | Database setup |
| `src/main/handlers/` | Backend logic |
| `tailwind.config.js` | Style customization |

## Next Steps

1. **Add sample data** - Create a few products and customers
2. **Test workflows** - Try completing full transactions
3. **Customize** - Modify colors, add fields, change tax rate
4. **Build** - `npm run electron-build` for Windows installer
5. **Deploy** - Share the installer with other users

## Development Tips

- Hot reload: Changes save automatically in dev mode
- Database: Persists between restarts
- DevTools: F12 to see console and debug
- Code: React components in `src/`, backend logic in `src/main/`

## Production Build

When ready to distribute:

```bash
npm run electron-build
```

Creates:
- Windows installer (setup.exe)
- Portable executable (.exe)
- In `release/` folder

Share the .exe files with other Windows PCs!

---

**Need help?** Check [README.md](../README.md) for detailed documentation
