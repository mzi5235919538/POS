# INSTALLATION & SETUP GUIDE

## Complete POS System Setup Instructions

---

## ✅ Prerequisites

Before starting, ensure you have:

1. **Windows PC** (for production use)
2. **Node.js 14 or higher** - Download from [nodejs.org](https://nodejs.org)
3. **npm** (comes with Node.js)
4. **Internet connection** (for downloading dependencies)
5. **At least 1GB free disk space**

### Verify Installation

Open Command Prompt and run:
```bash
node --version    # Should show v14.x.x or higher
npm --version     # Should show 6.x.x or higher
```

---

## 🚀 Quick Installation (Recommended)

### Option 1: Using Setup Script (Windows)

1. **Navigate to the project folder** in Windows Explorer
   - Path: `d:\Codes\POS`

2. **Double-click** `setup.bat`
   - This will automatically install all dependencies
   - Wait for it to complete (2-5 minutes)

3. **After installation completes**, run in Command Prompt:
   ```bash
   npm start
   ```

### Option 2: Using Setup Script (macOS/Linux)

1. **Open Terminal** and navigate to the project:
   ```bash
   cd d:/Codes/POS
   ```

2. **Make the script executable**:
   ```bash
   chmod +x setup.sh
   ```

3. **Run the setup script**:
   ```bash
   ./setup.sh
   ```

4. **Start the app**:
   ```bash
   npm start
   ```

---

## 📋 Manual Installation

If setup scripts don't work, follow these steps:

### Step 1: Open Command Prompt

1. Press `Windows Key + R`
2. Type `cmd` and press Enter
3. Navigate to project:
   ```bash
   cd d:\Codes\POS
   ```

### Step 2: Install Dependencies

```bash
npm install
```

**What this does:**
- Downloads all required packages
- Installs React, Electron, SQLite, Tailwind CSS
- Takes 2-5 minutes depending on internet speed
- Creates `node_modules` folder

### Step 3: Start Development

```bash
npm start
```

**First run will:**
- Start React dev server (localhost:3000)
- Launch Electron window (may take 10-15 seconds)
- Show DevTools for debugging
- Create database file in AppData

### ✅ Success! You should see:
- React loading in console
- Electron window opening
- POS System dashboard displaying

---

## 🎯 First Time Usage

### 1. Add Sample Products

1. Click **"Inventory"** in sidebar
2. Click **"Add Product"**
3. Fill in details:
   ```
   SKU: PROD001
   Name: Laptop
   Price: 999.99
   Category: Electronics
   Quantity: 10
   ```
4. Click **"Create Product"**
5. Repeat for 3-5 more products

### 2. Add Sample Customers

1. Click **"Customers"** in sidebar
2. Click **"Add Customer"**
3. Fill in:
   ```
   Name: John Smith
   Email: john@example.com
   Phone: 555-1234
   City: New York
   ```
4. Click **"Create Customer"**

### 3. Process First Sale

1. Click **"Point of Sale"** in sidebar
2. Click **"Select Products"**
3. Search and select products
4. Click **"Add"**
5. View shopping cart on right
6. Click **"Pay with Cash"**
7. See confirmation message

### 4. View Reports

1. Click **"Reports"** in sidebar
2. Choose date range
3. View:
   - Total revenue
   - Top products
   - Stock levels
   - Inventory value

---

## 🛠️ Common Issues & Solutions

### ❌ "npm: command not found"

**Solution:**
- Node.js not installed
- Install from [nodejs.org](https://nodejs.org)
- Restart Command Prompt after installing
- Verify: `node --version`

### ❌ "Port 3000 already in use"

**Solution:**
```bash
# Option 1: Kill the process using port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Option 2: Change the port
set PORT=3001
npm start
```

### ❌ "React blank screen"

**Solution:**
- Wait 15-30 seconds for dev server to compile
- Check browser console (F12) for errors
- Try: `npm install` again
- Restart the app

### ❌ "Database locked error"

**Solution:**
1. Close all app instances
2. Navigate to: `C:\Users\YourUsername\AppData\Roaming\pos-system\`
3. Delete files with `.db-` prefix
4. Restart the app

### ❌ "Module not found"

**Solution:**
```bash
# Clear and reinstall
rmdir /s /q node_modules
npm install
npm start
```

### ❌ "Cannot find electron"

**Solution:**
```bash
npm install --save-dev electron
npm start
```

---

## 📚 After Installation

### Documentation Files

| File | Purpose |
|------|---------|
| **README.md** | Complete documentation |
| **QUICKSTART.md** | Quick start guide |
| **CONFIGURATION.md** | Customization guide |
| **FILES_CREATED.md** | Project structure |
| **PROJECT_SUMMARY.md** | Overview |

### Development Commands

```bash
npm start                  # Start development (Electron + React)
npm run react-start       # React server only (localhost:3000)
npm run electron-start    # Electron only (if React is running)
npm run electron-build    # Create Windows installer
npm run build             # Build React app only
npm test                  # Run tests (if configured)
```

### Folder Structure

```
d:\Codes\POS\
├── src/                   # React source code
├── public/                # Electron and HTML files
├── package.json           # Dependencies
├── tailwind.config.js     # Styling config
├── README.md              # Documentation
└── node_modules/          # Dependencies (created after npm install)
```

---

## 🔧 Customization

### Change Tax Rate

1. Open: `src/pages/Sales.js`
2. Find line ~65: `const taxAmount = totalAmount * 0.08;`
3. Change `0.08` to your rate (e.g., `0.10` for 10%)
4. Save - it will hot-reload!

### Change Colors

1. Open: `tailwind.config.js`
2. Modify the `colors` object
3. Examples:
   ```javascript
   primary: '#1F2937',      // Sidebar color
   secondary: '#3B82F6',    // Button color
   danger: '#EF4444',       // Error color
   ```

### Change App Title

1. Open: `src/components/Sidebar.js`
2. Find: `<h1 className="text-2xl font-bold">POS System</h1>`
3. Change "POS System" to your name
4. It updates automatically!

---

## 🏗️ Building for Distribution

### Create Windows Installer

```bash
npm run electron-build
```

**Output:**
- `release/pos-system Setup 1.0.0.exe` - Installer
- `release/pos-system 1.0.0.exe` - Portable version

**To distribute:**
1. Share the .exe files
2. Users run the installer
3. App works offline
4. Data saves locally

---

## 📊 Project Stats

- **Total Files**: 31 files
- **Code Files**: 20 files
- **Documentation**: 5 files
- **Config Files**: 6 files

---

## ✨ Features Ready to Use

| Feature | Status |
|---------|--------|
| Point of Sale checkout | ✅ Ready |
| Shopping cart | ✅ Ready |
| Product inventory | ✅ Ready |
| Customer database | ✅ Ready |
| Sales reports | ✅ Ready |
| Tax calculation | ✅ Ready (8%) |
| Payment methods | ✅ Ready |
| Low stock alerts | ✅ Ready |
| Search/filter | ✅ Ready |
| Professional UI | ✅ Ready |

---

## 🚨 Troubleshooting Checklist

Before asking for help, check:

- [ ] Node.js installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Project folder correct (`d:\Codes\POS`)
- [ ] Dependencies installed (`node_modules` folder exists)
- [ ] DevTools showing no errors (F12)
- [ ] Database file exists (check AppData)
- [ ] Port 3000 is free (if using React)
- [ ] 64-bit Windows or compatible OS
- [ ] Enough disk space (1GB+)

---

## 🎓 Learning Resources

### About the Technologies

- **React**: Frontend UI framework
- **Electron**: Desktop app framework
- **SQLite**: Local database
- **Tailwind**: CSS styling framework
- **Node.js**: Backend runtime

### Official Documentation

- [React Docs](https://react.dev)
- [Electron Docs](https://www.electronjs.org/docs)
- [SQLite Docs](https://www.sqlite.org/docs.html)
- [Node.js Docs](https://nodejs.org/docs)

---

## 📞 Support

If you encounter issues:

1. **Check documentation** - README.md, QUICKSTART.md
2. **Review error messages** - Usually give clear hints
3. **Search online** - Most issues are common and documented
4. **Try fresh install** - Sometimes solves mysterious issues
5. **Check prerequisites** - Node.js, npm versions

---

## ✅ Installation Summary

**You now have:**
- ✅ Complete POS system ready to use
- ✅ Modern React-based interface
- ✅ Local SQLite database
- ✅ All modules integrated (Sales, Inventory, Customers, Reports)
- ✅ Professional styling with Tailwind CSS
- ✅ Windows packaging ready
- ✅ Full documentation
- ✅ Sample data loading capability

**Next Step:** Run `npm start` and start using the system!

---

**Version**: 1.0.0  
**Created**: December 2025  
**Status**: ✅ Complete and Ready
