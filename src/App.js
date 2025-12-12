import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Sales from './pages/Sales';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import Reports from './pages/Reports';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('sales');

  const renderPage = () => {
    switch (currentPage) {
      case 'sales':
        return <Sales />;
      case 'inventory':
        return <Inventory />;
      case 'customers':
        return <Customers />;
      case 'reports':
        return <Reports />;
      default:
        return <Sales />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      <main className="flex-1 overflow-auto">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
