import React, { useState } from 'react';
import { Trash2, Plus, Minus, X } from 'lucide-react';

/**
 * ShoppingCart Component
 * Displays cart items with quantity controls and removal
 */
export function ShoppingCart({
  items = [],
  onUpdateQuantity = () => {},
  onRemoveItem = () => {},
  onApplyDiscount = () => {},
  subtotal = 0,
  discountAmount = 0,
  taxRate = 0.08,
}) {
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [discountType, setDiscountType] = useState('fixed'); // fixed or percent
  const [discountValue, setDiscountValue] = useState('');

  const taxAmount = (subtotal - discountAmount) * taxRate;
  const total = subtotal - discountAmount + taxAmount;

  const handleApplyDiscount = () => {
    const value = parseFloat(discountValue);
    if (isNaN(value) || value < 0) {
      alert('Invalid discount value');
      return;
    }

    const finalDiscount =
      discountType === 'percent'
        ? Math.round((subtotal * value) / 100 * 100) / 100
        : value;

    onApplyDiscount(finalDiscount);
    setDiscountValue('');
    setShowDiscountModal(false);
  };

  return (
    <div className="h-full flex flex-col bg-gray-900 rounded-lg overflow-hidden border border-gray-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-4 border-b border-gray-800">
        <h2 className="text-lg font-bold text-white">
          Shopping Cart ({items.length} items)
        </h2>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <div className="text-4xl mb-3">🛒</div>
            <p>No items in cart</p>
          </div>
        ) : (
          items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={onUpdateQuantity}
              onRemove={onRemoveItem}
            />
          ))
        )}
      </div>

      {/* Summary Section */}
      {items.length > 0 && (
        <div className="border-t border-gray-800 p-4 space-y-2 bg-gray-800/50">
          {/* Subtotal */}
          <div className="flex justify-between text-sm text-gray-300">
            <span>Subtotal:</span>
            <span className="font-semibold">${subtotal.toFixed(2)}</span>
          </div>

          {/* Discount */}
          {discountAmount > 0 && (
            <div className="flex justify-between text-sm text-green-400">
              <span>Discount:</span>
              <span className="font-semibold">-${discountAmount.toFixed(2)}</span>
            </div>
          )}

          {/* Tax */}
          <div className="flex justify-between text-sm text-gray-300">
            <span>Tax ({(taxRate * 100).toFixed(0)}%):</span>
            <span className="font-semibold">
              ${((subtotal - discountAmount) * taxRate).toFixed(2)}
            </span>
          </div>

          {/* Total */}
          <div className="flex justify-between text-lg font-bold text-white border-t border-gray-700 pt-2 mt-2">
            <span>Total:</span>
            <span className="text-blue-400">${total.toFixed(2)}</span>
          </div>

          {/* Discount Button */}
          <button
            onClick={() => setShowDiscountModal(true)}
            className="w-full mt-3 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded font-semibold transition-colors"
          >
            {discountAmount > 0
              ? 'Change Discount'
              : 'Apply Discount'}
          </button>
        </div>
      )}

      {/* Discount Modal */}
      {showDiscountModal && (
        <DiscountModal
          onApply={handleApplyDiscount}
          onClose={() => setShowDiscountModal(false)}
          discountType={discountType}
          setDiscountType={setDiscountType}
          discountValue={discountValue}
          setDiscountValue={setDiscountValue}
          subtotal={subtotal}
        />
      )}
    </div>
  );
}

/**
 * Cart Item Component
 */
function CartItem({ item, onUpdateQuantity, onRemove }) {
  const lineTotal = item.quantity * item.unitPrice;

  return (
    <div className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-blue-500 transition-colors">
      {/* Item Header */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h4 className="font-semibold text-white">{item.name}</h4>
          <p className="text-xs text-gray-400">{item.sku}</p>
        </div>
        <button
          onClick={() => onRemove(item.id)}
          className="text-gray-400 hover:text-red-400 transition-colors p-1"
          title="Remove item"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Price and Quantity */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-400">Unit: ${item.unitPrice.toFixed(2)}</p>
          <p className="text-lg font-bold text-blue-400">
            ${lineTotal.toFixed(2)}
          </p>
        </div>

        {/* Quantity Controls */}
        <QuantityControl
          quantity={item.quantity}
          onChangeQuantity={(newQty) => onUpdateQuantity(item.id, newQty)}
          maxQuantity={item.maxStock || 999}
        />
      </div>
    </div>
  );
}

/**
 * Quantity Control Component
 */
function QuantityControl({ quantity, onChangeQuantity, maxQuantity = 999 }) {
  const handleChange = (newQty) => {
    if (newQty > 0 && newQty <= maxQuantity) {
      onChangeQuantity(newQty);
    }
  };

  return (
    <div className="flex items-center gap-2 bg-gray-700 rounded p-1">
      <button
        onClick={() => handleChange(quantity - 1)}
        disabled={quantity <= 1}
        className="p-1 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Minus className="w-4 h-4" />
      </button>

      <input
        type="number"
        value={quantity}
        onChange={(e) => {
          const val = parseInt(e.target.value) || 1;
          handleChange(val);
        }}
        className="w-12 bg-gray-600 text-white text-center py-1 rounded border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        min="1"
        max={maxQuantity}
      />

      <button
        onClick={() => handleChange(quantity + 1)}
        disabled={quantity >= maxQuantity}
        className="p-1 text-gray-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

/**
 * Discount Modal
 */
function DiscountModal({
  onApply,
  onClose,
  discountType,
  setDiscountType,
  discountValue,
  setDiscountValue,
  subtotal,
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-6 max-w-sm w-full mx-4 border border-gray-800">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white">Apply Discount</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Discount Type */}
        <div className="mb-4">
          <label className="block text-sm text-gray-300 mb-2">
            Discount Type
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setDiscountType('fixed')}
              className={`flex-1 px-4 py-2 rounded font-semibold transition-colors ${
                discountType === 'fixed'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Fixed Amount ($)
            </button>
            <button
              onClick={() => setDiscountType('percent')}
              className={`flex-1 px-4 py-2 rounded font-semibold transition-colors ${
                discountType === 'percent'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Percentage (%)
            </button>
          </div>
        </div>

        {/* Discount Amount */}
        <div className="mb-4">
          <label className="block text-sm text-gray-300 mb-2">
            Amount
          </label>
          <div className="relative">
            <input
              type="number"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder="Enter amount"
              className="w-full px-4 py-2 pr-8 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
            <span className="absolute right-3 top-3 text-gray-400">
              {discountType === 'fixed' ? '$' : '%'}
            </span>
          </div>

          {/* Preview */}
          {discountValue && (
            <p className="text-sm text-gray-400 mt-2">
              Subtotal: ${subtotal.toFixed(2)} →{' '}
              <span className="text-green-400">
                $
                {(
                  subtotal -
                  (discountType === 'percent'
                    ? (subtotal * parseFloat(discountValue)) / 100
                    : parseFloat(discountValue))
                ).toFixed(2)}
              </span>
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onApply}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-semibold transition-colors"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
