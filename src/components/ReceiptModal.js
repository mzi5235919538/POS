import React, { useRef, useState } from 'react';
import { X, Printer, Mail, Download } from 'lucide-react';

/**
 * ReceiptModal Component
 * Displays itemized receipt and enables printing/emailing
 */
export function ReceiptModal({
  isOpen = false,
  onClose = () => {},
  receipt = null,
  onPrint = () => {},
}) {
  const printRef = useRef();
  const [isPrinting, setIsPrinting] = useState(false);

  if (!isOpen || !receipt) return null;

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const printWindow = window.open('', '', 'height=800,width=600');
      printWindow.document.write(generatePrintHTML());
      printWindow.document.close();
      printWindow.print();
      onPrint?.();
    } finally {
      setIsPrinting(false);
    }
  };

  const generatePrintHTML = () => {
    const { items, subtotal, discount, tax, total, paymentMethod, reference, timestamp } = receipt;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt</title>
        <style>
          body { font-family: monospace; margin: 0; padding: 20px; }
          .receipt { max-width: 400px; margin: 0 auto; }
          h1 { text-align: center; font-size: 20px; margin: 0 0 10px 0; }
          .store-info { text-align: center; font-size: 11px; margin-bottom: 20px; border-bottom: 1px solid #000; padding-bottom: 10px; }
          .ref-num { text-align: center; font-size: 12px; font-weight: bold; margin-bottom: 10px; }
          .items { margin: 15px 0; }
          .item { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 5px; }
          .item-name { flex: 1; }
          .item-qty { width: 40px; text-align: center; }
          .item-price { width: 60px; text-align: right; }
          .divider { border-top: 1px dashed #000; margin: 10px 0; }
          .summary { margin: 15px 0; }
          .summary-line { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px; }
          .summary-line.total { font-weight: bold; font-size: 14px; margin-top: 8px; }
          .payment-info { text-align: center; font-size: 11px; margin-top: 15px; padding-top: 10px; border-top: 1px solid #000; }
          .footer { text-align: center; font-size: 10px; margin-top: 15px; color: #666; }
        </style>
      </head>
      <body>
        <div class="receipt">
          <h1>RECEIPT</h1>
          <div class="store-info">
            <div>POS System Store</div>
            <div>Thank you for your purchase!</div>
          </div>
          
          <div class="ref-num">Ref: ${reference}</div>
          <div style="text-align: center; font-size: 11px;">${new Date(timestamp).toLocaleString()}</div>
          
          <div class="divider"></div>
          
          <div class="items">
            <div style="display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 8px; font-size: 12px;">
              <div style="flex: 1;">Item</div>
              <div style="width: 40px; text-align: center;">Qty</div>
              <div style="width: 60px; text-align: right;">Price</div>
            </div>
            ${items.map(item => `
              <div class="item">
                <div class="item-name">${item.name}</div>
                <div class="item-qty">x${item.quantity}</div>
                <div class="item-price">$${(item.price * item.quantity).toFixed(2)}</div>
              </div>
            `).join('')}
          </div>
          
          <div class="divider"></div>
          
          <div class="summary">
            <div class="summary-line">
              <span>Subtotal:</span>
              <span>$${subtotal.toFixed(2)}</span>
            </div>
            ${discount > 0 ? `
              <div class="summary-line">
                <span>Discount:</span>
                <span>-$${discount.toFixed(2)}</span>
              </div>
            ` : ''}
            <div class="summary-line">
              <span>Tax (8%):</span>
              <span>$${tax.toFixed(2)}</span>
            </div>
            <div class="summary-line total">
              <span>TOTAL:</span>
              <span>$${total.toFixed(2)}</span>
            </div>
          </div>
          
          <div class="payment-info">
            <div>Payment: ${paymentMethod}</div>
          </div>
          
          <div class="footer">
            <div>--- Thank You ---</div>
            <div>Please retain receipt for records</div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const { items, subtotal, discount, tax, total, paymentMethod, reference, customerName, timestamp } = receipt;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Receipt #{reference}</h2>
          <button
            onClick={onClose}
            className="hover:bg-blue-800 rounded p-1 transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Receipt Content */}
        <div className="flex-1 overflow-auto bg-gray-900 p-6">
          <div className="max-w-lg mx-auto font-mono text-sm space-y-3">
            {/* Store Header */}
            <div className="text-center border-b border-gray-700 pb-3">
              <h3 className="text-lg font-bold text-white">POS System Store</h3>
              <p className="text-gray-400 text-xs">Thank you for your purchase!</p>
            </div>

            {/* Receipt Info */}
            <div className="text-center text-gray-400 text-xs space-y-1">
              <p>Receipt #{reference}</p>
              <p>{new Date(timestamp).toLocaleString()}</p>
              {customerName && <p className="text-white">Customer: {customerName}</p>}
            </div>

            {/* Items */}
            <div className="border-t border-gray-700 pt-3">
              <div className="flex justify-between text-gray-400 text-xs font-bold mb-2">
                <span>Item</span>
                <span className="w-12 text-center">Qty</span>
                <span className="w-20 text-right">Price</span>
              </div>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-gray-300 text-xs">
                    <span className="flex-1">{item.name}</span>
                    <span className="w-12 text-center">x{item.quantity}</span>
                    <span className="w-20 text-right">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="border-t border-gray-700 pt-3 space-y-2">
              <div className="flex justify-between text-gray-400 text-xs">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-400 text-xs">
                  <span>Discount:</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-400 text-xs">
                <span>Tax (8%):</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white text-sm font-bold border-t border-gray-700 pt-2">
                <span>TOTAL:</span>
                <span className="text-blue-400">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="text-center border-t border-gray-700 pt-3">
              <p className="text-gray-400 text-xs">Payment Method:</p>
              <p className="text-white font-bold">{paymentMethod}</p>
            </div>

            {/* Footer */}
            <div className="text-center text-gray-500 text-xs pt-3 border-t border-gray-700">
              <p>Thank you for your business</p>
              <p>Please retain receipt for records</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-gray-700 px-6 py-4 flex gap-3 justify-between">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg font-semibold transition-colors"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            disabled={isPrinting}
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            {isPrinting ? 'Printing...' : 'Print'}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Simple Receipt Display for integration
 * Lightweight version without modal
 */
export function ReceiptDisplay({ receipt, loading = false }) {
  if (!receipt) return null;

  const { items, subtotal, discount, tax, total } = receipt;

  return (
    <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
      <h3 className="text-center text-white font-bold mb-3 text-lg">Receipt Preview</h3>
      
      {/* Items */}
      <div className="space-y-1 mb-3 max-h-40 overflow-y-auto">
        {items.map((item, idx) => (
          <div key={idx} className="flex justify-between text-gray-300 text-xs">
            <span>{item.name}</span>
            <span>x{item.quantity}</span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="border-t border-gray-700 pt-2 space-y-1 text-xs">
        <div className="flex justify-between text-gray-400">
          <span>Subtotal:</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-green-400">
            <span>Discount:</span>
            <span>-${discount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-gray-400">
          <span>Tax:</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-white font-bold text-sm border-t border-gray-700 pt-1 mt-1">
          <span>TOTAL:</span>
          <span className="text-blue-400">${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
