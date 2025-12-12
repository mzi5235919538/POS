import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Clock } from 'lucide-react';

/**
 * HeldSalesModal Component
 * Manage held sales and resume transactions
 */
export function HeldSalesModal({
  isOpen = false,
  onClose = () => {},
  onResume = () => {},
  heldSales = [],
  loading = false,
}) {
  const [selectedSale, setSelectedSale] = useState(null);

  if (!isOpen) return null;

  const handleResume = (sale) => {
    onResume(sale);
    setSelectedSale(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Held Sales</h2>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-amber-800 rounded p-1 transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Loading held sales...</p>
            </div>
          ) : heldSales.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No held sales</p>
            </div>
          ) : (
            <div className="space-y-3">
              {heldSales.map((sale) => (
                <div
                  key={sale.id}
                  onClick={() => setSelectedSale(sale)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedSale?.id === sale.id
                      ? 'border-amber-500 bg-gray-700'
                      : 'border-gray-700 bg-gray-900 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-white font-semibold">
                        {sale.customerName || 'No Customer'} - {sale.itemCount} items
                      </p>
                      <p className="text-sm text-gray-400">
                        Ref: {sale.reference}
                      </p>
                      <p className="text-sm text-gray-400">
                        {new Date(sale.heldAt).toLocaleString()}
                      </p>
                      <p className="text-lg font-bold text-blue-400 mt-2">
                        ${sale.total.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-3 py-1 bg-amber-900 text-amber-200 rounded text-xs font-bold">
                        HELD
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-700 px-6 py-4 flex gap-3 justify-between">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => selectedSale && handleResume(selectedSale)}
            disabled={!selectedSale || loading}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Resume Sale
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Hold Sale Dialog
 * Simple confirmation dialog for holding current sale
 */
export function HoldSaleDialog({
  isOpen = false,
  onConfirm = () => {},
  onCancel = () => {},
  itemCount = 0,
  total = 0,
  customerName = '',
}) {
  const [reference, setReference] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReference(generateReference());
    }
  }, [isOpen]);

  const generateReference = () => {
    return `HOLD-${Date.now().toString().slice(-6)}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-md">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-4">
          <h2 className="text-xl font-bold text-white">Hold This Sale?</h2>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="bg-gray-900 p-4 rounded-lg space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-400">Items:</span>
              <span className="text-white font-semibold">{itemCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total:</span>
              <span className="text-blue-400 font-bold text-lg">${total.toFixed(2)}</span>
            </div>
            {customerName && (
              <div className="flex justify-between">
                <span className="text-gray-400">Customer:</span>
                <span className="text-white">{customerName}</span>
              </div>
            )}
            <div className="border-t border-gray-700 pt-3">
              <span className="text-gray-400 text-sm">Reference:</span>
              <p className="text-white font-mono font-bold text-lg">{reference}</p>
              <p className="text-xs text-gray-500 mt-1">Save this number to resume later</p>
            </div>
          </div>

          <p className="text-sm text-gray-400 text-center">
            This sale will be saved and can be resumed later using the reference number.
          </p>
        </div>

        {/* Footer */}
        <div className="bg-gray-700 px-6 py-4 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(reference)}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
          >
            Hold Sale
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Utility to store held sales in localStorage
 */
export const HeldSalesStorage = {
  save: (sale) => {
    const sales = HeldSalesStorage.getAll();
    sales.push({
      ...sale,
      id: `sale-${Date.now()}`,
      heldAt: new Date().toISOString(),
    });
    localStorage.setItem('held_sales', JSON.stringify(sales));
  },

  getAll: () => {
    try {
      return JSON.parse(localStorage.getItem('held_sales') || '[]');
    } catch {
      return [];
    }
  },

  remove: (id) => {
    const sales = HeldSalesStorage.getAll();
    const filtered = sales.filter(s => s.id !== id);
    localStorage.setItem('held_sales', JSON.stringify(filtered));
  },

  clear: () => {
    localStorage.removeItem('held_sales');
  },
};
