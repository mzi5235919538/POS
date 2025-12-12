import React, { useState } from 'react';
import { X, Delete } from 'lucide-react';

/**
 * NumericKeypad Component
 * Quick numeric entry for quantities with calculator-style buttons
 */
export function NumericKeypad({
  value = '',
  onChange = () => {},
  onConfirm = () => {},
  onCancel = () => {},
  placeholder = 'Enter quantity',
  title = 'Quantity',
}) {
  const handleNumClick = (num) => {
    onChange(value + num);
  };

  const handleBackspace = () => {
    onChange(value.slice(0, -1));
  };

  const handleClear = () => {
    onChange('');
  };

  const handleDecimal = () => {
    if (!value.includes('.')) {
      onChange(value ? value + '.' : '0.');
    }
  };

  const buttons = [
    ['7', '8', '9'],
    ['4', '5', '6'],
    ['1', '2', '3'],
    ['0', '.', 'C'],
  ];

  return (
    <div className="space-y-3">
      {/* Display */}
      <div className="bg-gray-800 border-2 border-gray-700 rounded-lg p-4">
        <p className="text-xs text-gray-400 mb-1">{title}</p>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
          placeholder={placeholder}
          className="w-full bg-gray-700 text-white text-3xl font-bold text-right px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Keypad Grid */}
      <div className="grid grid-cols-3 gap-2">
        {buttons.map((row, rowIdx) => (
          <div key={rowIdx} className="contents">
            {row.map((btn) => (
              <button
                key={btn}
                onClick={() => {
                  if (btn === 'C') handleClear();
                  else if (btn === '.') handleDecimal();
                  else handleNumClick(btn);
                }}
                className="p-3 text-lg font-bold rounded-lg transition-all active:scale-95 bg-gray-700 hover:bg-gray-600 text-white border border-gray-600 hover:border-gray-500"
              >
                {btn}
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-3 gap-2">
        {/* Backspace */}
        <button
          onClick={handleBackspace}
          disabled={value.length === 0}
          className="p-3 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
        >
          <Delete className="w-5 h-5" />
        </button>

        {/* Confirm */}
        <button
          onClick={() => {
            onConfirm(value);
            handleClear();
          }}
          className="p-3 col-span-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-colors"
        >
          OK
        </button>
      </div>

      {/* Cancel Button */}
      <button
        onClick={() => {
          handleClear();
          onCancel();
        }}
        className="w-full p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
      >
        <X className="w-4 h-4" />
        Cancel
      </button>
    </div>
  );
}

/**
 * Compact Numeric Keypad
 * Smaller version for inline use
 */
export function CompactNumericKeypad({
  value = '',
  onChange = () => {},
  onConfirm = () => {},
  maxWidth = 'max-w-xs',
}) {
  const handleNumClick = (num) => {
    const newValue = value + num;
    if (parseFloat(newValue) <= 9999) {
      onChange(newValue);
    }
  };

  const handleBackspace = () => {
    onChange(value.slice(0, -1));
  };

  return (
    <div className={`${maxWidth} space-y-2`}>
      {/* Display */}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ''))}
        placeholder="Qty"
        className="w-full bg-gray-700 text-white text-2xl font-bold text-center px-2 py-1 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
      />

      {/* Quick Buttons */}
      <div className="grid grid-cols-5 gap-1">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((btn) => (
          <button
            key={btn}
            onClick={() => handleNumClick(btn)}
            className="py-1 text-sm font-bold rounded bg-gray-700 hover:bg-gray-600 text-white transition-colors active:scale-95"
          >
            {btn}
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-1">
        <button
          onClick={handleBackspace}
          disabled={value.length === 0}
          className="p-1 text-xs font-bold rounded bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 text-white transition-colors"
        >
          ⌫ Del
        </button>
        <button
          onClick={() => onConfirm(value)}
          className="p-1 text-xs font-bold rounded bg-green-600 hover:bg-green-700 text-white transition-colors"
        >
          ✓ OK
        </button>
      </div>
    </div>
  );
}
