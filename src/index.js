import React from 'react';
import './index.css';
import App from './App';

const root = document.getElementById('root');
if (root) {
  const { createRoot } = require('react-dom/client');
  createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
