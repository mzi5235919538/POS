# POS System Development Guide

## Project Overview
A professional Point of Sale system for Windows built with Electron.js, React, and SQLite.

## Technology Stack
- **Frontend**: React 18.2 with Tailwind CSS 3.3
- **Desktop**: Electron 27
- **Database**: SQLite3 (better-sqlite3)
- **Icons**: Lucide React
- **Build**: React Scripts + Electron Builder

## Key Directories
- `/public` - Electron main process and HTML
- `/src/main` - Backend logic (database, IPC handlers)
- `/src/components` - React modal components
- `/src/pages` - Main feature pages (Sales, Inventory, Customers, Reports)
- `/src/utils` - Utility functions

## Core Modules

### 1. Sales Module (`src/pages/Sales.js`)
- Shopping cart functionality
- Product selection modal
- Real-time total calculation (8% tax)
- Payment method selection (Cash/Card)
- Customer association

### 2. Inventory Module (`src/pages/Inventory.js`)
- Product CRUD operations
- Search and category filtering
- Stock level monitoring
- Low stock alerts

### 3. Customers Module (`src/pages/Customers.js`)
- Customer database management
- Contact information tracking
- Customer type classification
- Purchase history

### 4. Reports Module (`src/pages/Reports.js`)
- Sales analytics by date range
- Payment method breakdown
- Top products by sales
- Inventory valuation
- Low stock monitoring

## Database Schema
All tables are created automatically in `src/main/database.js`:
- **products** - Inventory items with pricing
- **customers** - Customer information
- **sales** - Transaction records
- **sale_items** - Individual items per transaction

## IPC Communication
Frontend-Backend communication via Electron IPC:
- `/src/main/ipc.js` - Handler registration
- `/src/main/handlers/` - Individual handler implementations
- `/public/preload.js` - Secure API exposure to frontend

## Development Workflow
1. Run `npm start` to launch dev environment
2. React hot-reloading on code changes
3. Electron DevTools available for debugging
4. Database changes persist between sessions

## Common Customizations

### Change Tax Rate
Edit `src/pages/Sales.js` line: `const taxAmount = totalAmount * 0.08;`

### Add New Product Field
1. Modify schema in `src/main/database.js`
2. Update handler in `src/main/handlers/inventoryHandlers.js`
3. Update form in `src/components/ProductModal.js`

### Create New Module
1. Add new page in `src/pages/ModuleName.js`
2. Add handler in `src/main/handlers/moduleHandlers.js`
3. Register IPC in `src/main/ipc.js`
4. Add navigation in `src/components/Sidebar.js`

## Build & Deployment
- Development: `npm start`
- Production build: `npm run electron-build`
- Output: Windows installer and portable exe in release folder

## Important Notes
- Database file location: `%APPDATA%\pos-system\pos-system.db`
- All CSS uses Tailwind utilities (no separate CSS files needed)
- Use `window.api` in React components to call backend functions
- Modal components unmount when closed, resetting form state

## Future Enhancements
- Multi-location support
- User authentication
- Barcode scanning integration
- Receipt printing
- Cloud backup
- Mobile app companion
- Advanced reporting
- Discount/promotion system
