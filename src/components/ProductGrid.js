import React, { useState, useEffect } from 'react';
import {
  Search,
  Grid,
  List,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';

/**
 * ProductGrid Component
 * Displays products with search, category filtering, and inventory status
 */
export function ProductGrid({
  products = [],
  categories = [],
  onProductSelect = () => {},
  onBarcodeScanned = () => {},
  loading = false,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [filteredProducts, setFilteredProducts] = useState([]);

  // Filter products based on search and category
  useEffect(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(
        (p) => p.category_id === parseInt(selectedCategory)
      );
    }

    // Filter by search term (name, sku, barcode)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term) ||
          (p.barcode && p.barcode.toLowerCase().includes(term))
      );
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory]);

  // Handle barcode input from scanner
  const handleBarcodeInput = (e) => {
    if (e.key === 'Enter') {
      const barcode = e.target.value.trim();
      if (barcode) {
        const product = products.find((p) => p.barcode === barcode);
        if (product) {
          onBarcodeScanned(product);
        } else {
          alert('Product not found: ' + barcode);
        }
        e.target.value = '';
      }
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-900 rounded-lg overflow-hidden border border-gray-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-4 border-b border-gray-800">
        <h2 className="text-lg font-bold text-white mb-3">Products</h2>

        {/* Search Bar */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name, SKU, or barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Hidden Barcode Scanner Input */}
        <input
          type="text"
          placeholder="Barcode Scanner (hidden)"
          onKeyDown={handleBarcodeInput}
          className="hidden"
          autoFocus
        />

        {/* Filters Row */}
        <div className="flex gap-3 items-center">
          {/* Category Filter */}
          <div className="relative flex-1">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 pr-8 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-3 w-4 h-4 text-gray-500 pointer-events-none" />
          </div>

          {/* View Mode Toggle */}
          <div className="flex gap-1 bg-gray-700 rounded p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
              title="Grid view"
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
              title="List view"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Products Display */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-400">Loading products...</div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <AlertCircle className="w-12 h-12 mb-3 opacity-50" />
            <p>No products found</p>
          </div>
        ) : viewMode === 'grid' ? (
          // Grid View
          <div className="grid grid-cols-2 gap-3 auto-rows-max">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onProductSelect}
              />
            ))}
          </div>
        ) : (
          // List View
          <div className="space-y-2">
            {filteredProducts.map((product) => (
              <ProductListItem
                key={product.id}
                product={product}
                onSelect={onProductSelect}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Product Grid Card
 */
function ProductCard({ product, onSelect }) {
  const stockStatus =
    product.quantity === 0
      ? 'out'
      : product.quantity <= product.reorder_level
      ? 'low'
      : 'ok';

  const statusColors = {
    ok: 'bg-green-900/30 text-green-300 border-green-700',
    low: 'bg-yellow-900/30 text-yellow-300 border-yellow-700',
    out: 'bg-red-900/30 text-red-300 border-red-700',
  };

  const statusText = {
    ok: `${product.quantity} in stock`,
    low: `Low stock (${product.quantity})`,
    out: 'Out of stock',
  };

  return (
    <button
      onClick={() => onSelect(product)}
      disabled={product.quantity === 0}
      className={`p-3 rounded-lg border-2 text-left transition-all ${
        product.quantity === 0
          ? 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
          : 'bg-gray-800 border-gray-700 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer active:scale-95'
      }`}
    >
      {/* Product Image Placeholder */}
      {product.image_path ? (
        <div className="w-full h-24 bg-gray-700 rounded mb-2 overflow-hidden">
          <img
            src={product.image_path}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-full h-24 bg-gradient-to-br from-gray-700 to-gray-800 rounded mb-2 flex items-center justify-center">
          <span className="text-gray-500 text-2xl">📦</span>
        </div>
      )}

      {/* Product Name */}
      <h3 className="font-semibold text-white text-sm truncate">
        {product.name}
      </h3>

      {/* SKU */}
      <p className="text-xs text-gray-400 mb-2">{product.sku}</p>

      {/* Price */}
      <p className="text-lg font-bold text-blue-400 mb-2">
        ${product.price.toFixed(2)}
      </p>

      {/* Stock Status */}
      <div
        className={`text-xs px-2 py-1 rounded border ${statusColors[stockStatus]}`}
      >
        {statusText[stockStatus]}
      </div>
    </button>
  );
}

/**
 * Product List Item
 */
function ProductListItem({ product, onSelect }) {
  const stockStatus =
    product.quantity === 0
      ? 'out'
      : product.quantity <= product.reorder_level
      ? 'low'
      : 'ok';

  const statusColors = {
    ok: 'bg-green-900/30 text-green-300',
    low: 'bg-yellow-900/30 text-yellow-300',
    out: 'bg-red-900/30 text-red-300',
  };

  return (
    <button
      onClick={() => onSelect(product)}
      disabled={product.quantity === 0}
      className={`w-full p-3 rounded-lg border-2 text-left transition-all flex items-center justify-between ${
        product.quantity === 0
          ? 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
          : 'bg-gray-800 border-gray-700 hover:border-blue-500 cursor-pointer'
      }`}
    >
      <div className="flex-1">
        <h3 className="font-semibold text-white">{product.name}</h3>
        <div className="flex gap-3 text-xs text-gray-400 mt-1">
          <span>SKU: {product.sku}</span>
          {product.category_name && <span>•</span>}
          {product.category_name && <span>{product.category_name}</span>}
          {product.supplier_name && <span>•</span>}
          {product.supplier_name && <span>{product.supplier_name}</span>}
        </div>
      </div>

      <div className="flex items-center gap-3 ml-4">
        <div className="text-right">
          <p className="text-lg font-bold text-blue-400">
            ${product.price.toFixed(2)}
          </p>
          <p
            className={`text-xs px-2 py-1 rounded ${statusColors[stockStatus]}`}
          >
            {product.quantity} in stock
          </p>
        </div>
      </div>
    </button>
  );
}
