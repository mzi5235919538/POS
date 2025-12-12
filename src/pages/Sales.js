import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Users, AlertCircle } from 'lucide-react';
import { ProductGrid } from '../components/ProductGrid';
import { ShoppingCart } from '../components/ShoppingCart';
import { PaymentSection } from '../components/PaymentSection';
import { NumericKeypad } from '../components/NumericKeypad';
import { ReceiptModal } from '../components/ReceiptModal';
import { HeldSalesModal, HoldSaleDialog, HeldSalesStorage } from '../components/HoldSaleModal';

/**
 * Main Sales Page
 * Complete POS sales interface with all components integrated
 */
export default function Sales() {
  // Products and Categories
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  // Shopping Cart
  const [cartItems, setCartItems] = useState([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountType, setDiscountType] = useState('fixed'); // 'fixed' or 'percentage'

  // Customer
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  // Payment
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // UI Modals
  const [showNumericKeypad, setShowNumericKeypad] = useState(false);
  const [keypadValue, setKeypadValue] = useState('');
  const [keypadCallback, setKeypadCallback] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [showHeldSales, setShowHeldSales] = useState(false);
  const [heldSales, setHeldSales] = useState([]);
  const [showHoldDialog, setShowHoldDialog] = useState(false);

  // Fetch products and categories on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setProductsLoading(true);

      // Fetch products
      const productsData = await window.api.invoke('get-products');
      setProducts(productsData || []);

      // Extract unique categories
      const uniqueCategories = [...new Set(productsData?.map(p => p.category).filter(Boolean))];
      setCategories(uniqueCategories);

      // Fetch customers
      const customersData = await window.api.invoke('get-customers');
      setCustomers(customersData || []);

      // Load held sales
      const held = HeldSalesStorage.getAll();
      setHeldSales(held);
    } catch (error) {
      console.error('Error loading data:', error);
      setPaymentError('Failed to load products. Check backend connection.');
    } finally {
      setProductsLoading(false);
    }
  };

  // Calculate cart totals
  const calculateTotals = useCallback(() => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    let discount = 0;
    if (discountAmount > 0) {
      if (discountType === 'percentage') {
        discount = (subtotal * discountAmount) / 100;
      } else {
        discount = discountAmount;
      }
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * 0.08; // 8% tax
    const total = taxableAmount + tax;

    return { subtotal, discount, tax, total };
  }, [cartItems, discountAmount, discountType]);

  const totals = calculateTotals();

  // Product selection handler
  const handleProductSelect = (product) => {
    if (product.stock_status === 'out_of_stock') return;

    const existingItem = cartItems.find(item => item.id === product.id);

    if (existingItem) {
      setCartItems(
        cartItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems([
        ...cartItems,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          sku: product.sku,
        },
      ]);
    }
  };

  // Barcode scanner handler
  const handleBarcodeScanned = (product) => {
    handleProductSelect(product);
  };

  // Quantity update handler
  const handleUpdateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(itemId);
      return;
    }

    setCartItems(
      cartItems.map(item =>
        item.id === itemId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  // Item removal handler
  const handleRemoveItem = (itemId) => {
    setCartItems(cartItems.filter(item => item.id !== itemId));
  };

  // Quantity keypad
  const openQuantityKeypad = (itemId, currentQty) => {
    setKeypadValue(currentQty.toString());
    setKeypadCallback(() => (value) => {
      const qty = parseInt(value) || 1;
      handleUpdateQuantity(itemId, qty);
      setShowNumericKeypad(false);
    });
    setShowNumericKeypad(true);
  };

  // Discount handler
  const handleApplyDiscount = (amount, type) => {
    setDiscountAmount(amount);
    setDiscountType(type);
  };

  // Payment completion handler
  const handlePaymentComplete = async (paymentDetails) => {
    if (cartItems.length === 0) {
      setPaymentError('Cart is empty');
      return;
    }

    setIsProcessingPayment(true);
    setPaymentError('');

    try {
      // Prepare sale data
      const saleData = {
        customer_id: selectedCustomer?.id || null,
        payment_method: paymentDetails.method,
        subtotal: totals.subtotal,
        discount_amount: totals.discount,
        tax_amount: totals.tax,
        total_amount: totals.total,
        items: cartItems.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          unit_price: item.price,
          subtotal: item.price * item.quantity,
        })),
      };

      // Create sale in database
      const response = await window.api.invoke('create-sale', saleData);

      if (response.success) {
        // Generate receipt
        const receiptData = {
          reference: response.saleId || `SALE-${Date.now()}`,
          timestamp: new Date().toISOString(),
          customerName: selectedCustomer?.name,
          items: cartItems,
          subtotal: totals.subtotal,
          discount: totals.discount,
          tax: totals.tax,
          total: totals.total,
          paymentMethod: paymentDetails.method,
        };

        setReceipt(receiptData);
        setShowReceiptModal(true);

        // Reset cart after successful payment
        setTimeout(() => {
          resetCart();
        }, 500);
      } else {
        setPaymentError(response.error || 'Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentError('Payment processing error. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Hold sale handler
  const handleHoldSale = (reference) => {
    try {
      const saleData = {
        reference,
        customerName: selectedCustomer?.name,
        itemCount: cartItems.length,
        items: cartItems,
        total: totals.total,
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        discountAmount,
        discountType,
      };

      HeldSalesStorage.save(saleData);
      setHeldSales(HeldSalesStorage.getAll());
      setShowHoldDialog(false);
      resetCart();
      setPaymentError('Sale held successfully!');
      setTimeout(() => setPaymentError(''), 3000);
    } catch (error) {
      console.error('Hold sale error:', error);
      setPaymentError('Failed to hold sale');
    }
  };

  // Resume held sale
  const handleResumeSale = (sale) => {
    setCartItems(sale.items);
    setDiscountAmount(sale.discountAmount || 0);
    setDiscountType(sale.discountType || 'fixed');
    setShowHeldSales(false);

    // Remove from held sales
    HeldSalesStorage.remove(sale.id);
    setHeldSales(HeldSalesStorage.getAll());
  };

  // Reset cart
  const resetCart = () => {
    setCartItems([]);
    setDiscountAmount(0);
    setDiscountType('fixed');
    setSelectedCustomer(null);
    setPaymentError('');
  };

  // Cancel transaction
  const handleCancel = () => {
    if (cartItems.length > 0 && !window.confirm('Clear current transaction?')) {
      return;
    }
    resetCart();
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-800 px-6 py-4 flex items-center justify-between shadow-lg">
        <h1 className="text-3xl font-bold text-white">Point of Sale</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowHeldSales(true)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors"
          >
            Held Sales ({heldSales.length})
          </button>
          {paymentError && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              paymentError.includes('successfully')
                ? 'bg-green-900 text-green-200'
                : 'bg-red-900 text-red-200'
            }`}>
              <AlertCircle className="w-5 h-5" />
              <span>{paymentError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden gap-4 p-4">
        {/* Left Side - Products */}
        <div className="flex-1 bg-gray-800 rounded-lg p-4 flex flex-col min-w-0">
          <ProductGrid
            products={products}
            categories={categories}
            onProductSelect={handleProductSelect}
            onBarcodeScanned={handleBarcodeScanned}
            loading={productsLoading}
          />
        </div>

        {/* Right Side - Cart and Payment */}
        <div className="w-96 flex flex-col gap-4 min-w-0">
          {/* Cart Section */}
          <div className="flex-1 bg-gray-800 rounded-lg p-4 flex flex-col overflow-hidden">
            <h2 className="text-xl font-bold text-white mb-4">Shopping Cart</h2>
            {cartItems.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Plus className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No items in cart</p>
                  <p className="text-sm text-gray-500 mt-1">Select products to begin</p>
                </div>
              </div>
            ) : (
              <ShoppingCart
                items={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onApplyDiscount={handleApplyDiscount}
                subtotal={totals.subtotal}
                discountAmount={totals.discount}
                taxRate={0.08}
                onQuantityKeypadOpen={openQuantityKeypad}
              />
            )}
          </div>

          {/* Payment Section */}
          {cartItems.length > 0 && (
            <div className="flex-1 bg-gray-800 rounded-lg p-4 flex flex-col overflow-hidden">
              <h2 className="text-xl font-bold text-white mb-4">Payment</h2>
              <PaymentSection
                total={totals.total}
                onPaymentComplete={handlePaymentComplete}
                onHoldSale={() => setShowHoldDialog(true)}
                onCancel={handleCancel}
                isProcessing={isProcessingPayment}
                customerName={selectedCustomer?.name}
              />
            </div>
          )}
        </div>
      </div>

      {/* Numeric Keypad Modal */}
      {showNumericKeypad && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg w-full max-w-xs p-6">
            <NumericKeypad
              value={keypadValue}
              onChange={setKeypadValue}
              onConfirm={keypadCallback}
              onCancel={() => setShowNumericKeypad(false)}
            />
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        receipt={receipt}
      />

      {/* Held Sales Modal */}
      <HeldSalesModal
        isOpen={showHeldSales}
        onClose={() => setShowHeldSales(false)}
        onResume={handleResumeSale}
        heldSales={heldSales}
      />

      {/* Hold Sale Dialog */}
      <HoldSaleDialog
        isOpen={showHoldDialog}
        onConfirm={handleHoldSale}
        onCancel={() => setShowHoldDialog(false)}
        itemCount={cartItems.length}
        total={totals.total}
        customerName={selectedCustomer?.name}
      />
    </div>
  );
}
