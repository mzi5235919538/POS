# Configuration Guide

## Application Configuration

### 1. Tax Rate (Sales Module)

**File**: `src/pages/Sales.js`  
**Line**: ~65

```javascript
const taxAmount = totalAmount * 0.08; // 8% tax
```

To change to 10%:
```javascript
const taxAmount = totalAmount * 0.10; // 10% tax
```

---

### 2. Styling & Colors (Tailwind CSS)

**File**: `tailwind.config.js`

Current theme colors:
```javascript
colors: {
  primary: '#1F2937',      // Dark gray (sidebar)
  secondary: '#3B82F6',    // Blue (buttons, links)
  accent: '#F59E0B',       // Amber (warnings)
  success: '#10B981',      // Green (success)
  danger: '#EF4444',       // Red (errors)
  warning: '#F59E0B',      // Amber (alerts)
}
```

To customize, modify the color codes in `tailwind.config.js`

**Sidebar Theme**: `src/components/Sidebar.js`
```javascript
// Change gradient: bg-gradient-to-b from-gray-900 to-gray-800
// Change button color: bg-blue-600 → bg-green-600
```

---

### 3. Application Title & Info

**File**: `public/index.html`
```html
<title>POS System</title>
```

**File**: `src/components/Sidebar.js`
```javascript
<h1 className="text-2xl font-bold text-blue-400">POS System</h1>
<p className="text-gray-400 text-sm mt-1">Professional Edition</p>
```

---

### 4. Database Configuration

**File**: `src/main/database.js`

- Database location: `%APPDATA%\pos-system\pos-system.db`
- WAL mode enabled for performance
- Auto-creates all tables on first run

To change location:
```javascript
const getDbPath = () => {
  const appPath = app.getPath('userData');
  return path.join(appPath, 'your-new-path.db');
};
```

---

### 5. Electron Window Settings

**File**: `public/electron.js`

```javascript
const mainWindow = new BrowserWindow({
  width: 1400,           // Window width
  height: 900,           // Window height
  minWidth: 1000,        // Minimum width
  minHeight: 700,        // Minimum height
});
```

---

### 6. Add Product Field

To add a new field to products (e.g., "Manufacturer"):

**Step 1**: Update database schema
```javascript
// src/main/database.js - createTables() function
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  manufacturer TEXT,      // ← Add this
  price REAL NOT NULL,
  // ... rest of fields
)
```

**Step 2**: Update handler
```javascript
// src/main/handlers/inventoryHandlers.js
const handleCreateProduct = async (event, data) => {
  const { sku, name, description, category, manufacturer, price, cost, quantity, reorderLevel } = data;
  
  const stmt = db.prepare(`
    INSERT INTO products (
      sku, name, description, category, manufacturer, price, cost, quantity, reorder_level
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    sku, name, description, category, manufacturer, price, cost, quantity, reorderLevel
  );
```

**Step 3**: Update form
```javascript
// src/components/ProductModal.js
<div>
  <label className="block text-sm font-medium text-gray-900 mb-2">
    Manufacturer
  </label>
  <input
    type="text"
    name="manufacturer"
    value={formData.manufacturer}
    onChange={handleChange}
    className="input-field"
    placeholder="Enter manufacturer"
  />
</div>
```

---

### 7. Add Customer Field

Similar to products, to add "Company" field to customers:

**Step 1**: Update schema in `src/main/database.js`
```javascript
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT,          // ← Add this
  email TEXT,
  // ... rest
)
```

**Step 2**: Update handlers in `src/main/handlers/customerHandlers.js`

**Step 3**: Update form in `src/components/CustomerModal.js`

---

### 8. Modify Report Filters

**File**: `src/pages/Reports.js`

To add category filter to reports:
```javascript
// Modify handleGetSalesReport query
let dateFilter = 'WHERE 1=1';
if (params.category) {
  dateFilter += ` AND p.category = ?`;
  params.push(params.category);
}
```

---

### 9. Payment Methods

**File**: `src/pages/Sales.js`

Current methods: Cash, Card

To add more methods:
```javascript
<button
  onClick={() => handleCompleteSale('check')}
  className="btn-secondary w-full"
>
  Pay with Check
</button>
```

---

### 10. Create New Module (Dashboard Example)

**Step 1**: Create page
```javascript
// src/pages/Dashboard.js
import React from 'react';

function Dashboard() {
  return (
    <div className="p-6">
      <h1 className="text-4xl font-bold">Dashboard</h1>
      {/* Add content */}
    </div>
  );
}

export default Dashboard;
```

**Step 2**: Add handler (if needed)
```javascript
// src/main/handlers/dashboardHandlers.js
const handleGetDashboard = async (event) => {
  try {
    const db = getDatabase();
    const data = db.prepare(`SELECT ...`).all();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
```

**Step 3**: Register IPC
```javascript
// src/main/ipc.js
const { handleGetDashboard } = require('./handlers/dashboardHandlers');
ipcMain.handle('get-dashboard', handleGetDashboard);
```

**Step 4**: Add to App.js
```javascript
// src/App.js
import Dashboard from './pages/Dashboard';

case 'dashboard':
  return <Dashboard />;
```

**Step 5**: Add sidebar menu item
```javascript
// src/components/Sidebar.js
import { Activity } from 'lucide-react';

{ id: 'dashboard', label: 'Dashboard', icon: Activity }
```

---

### 11. Change Default Tax

All references:
- `src/pages/Sales.js` - line ~65
- May need to update reports if showing different tax rates

---

### 12. Preload API Exposure

To add new functions to window.api:

**File**: `public/preload.js`
```javascript
contextBridge.exposeInMainWorld('api', {
  // Existing...
  
  // New function
  getNewData: (filter) => ipcRenderer.invoke('get-new-data', filter),
});
```

---

### 13. Environment Variables

**File**: `.env`

Current variables:
```
REACT_APP_ENV=development
REACT_APP_API_URL=http://localhost:3000
```

Add more as needed for different environments

---

### 14. Build Configuration

**File**: `package.json` - build section

```json
"build": {
  "appId": "com.pos.app",
  "productName": "POS System",
  "win": {
    "target": ["nsis", "portable"]
  }
}
```

- `appId`: Unique identifier for your app
- `productName`: Name shown in installer
- `target`: nsis (installer) or portable (exe)

---

### 15. Keyboard Shortcuts

To add shortcuts, modify `src/main/ipc.js`:

```javascript
// Add to electron main process
globalShortcut.register('Ctrl+P', () => {
  // Print functionality
});

globalShortcut.register('Ctrl+N', () => {
  // New transaction
});
```

---

## Common Modifications Summary

| What | Where | How |
|------|-------|-----|
| Tax Rate | `src/pages/Sales.js` | Change 0.08 to your rate |
| Colors | `tailwind.config.js` | Modify hex codes |
| Title | `src/components/Sidebar.js` | Edit text |
| Window Size | `public/electron.js` | Change width/height |
| Database | `src/main/database.js` | Modify schema |
| Fields | Handlers + Components | Add to 3 places |
| Modules | Create page + register | Follow 5 steps |

---

## Performance Tips

1. **Database Indexes**: Added automatically on common fields
2. **Hot Reload**: Enabled in development for fast iteration
3. **Code Splitting**: React lazy load components if needed
4. **Image Optimization**: Use lucide-react icons (lightweight)
5. **Caching**: Consider adding electron-store for cache

---

## Deployment Considerations

1. **Code Signing**: For production, sign executable
2. **Auto Updates**: Can add electron-updater
3. **Crash Reporting**: Can add crash reporting service
4. **Analytics**: Can track usage patterns
5. **Logging**: Enable file logging for troubleshooting

---

**Questions?** Check the main README.md for more details!
