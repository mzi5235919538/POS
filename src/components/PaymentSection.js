import React, { useState } from 'react';
import {
  CreditCard,
  DollarSign,
  Smartphone,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

/**
 * PaymentSection Component
 * Handles payment method selection and payment processing
 */
export function PaymentSection({
  total = 0,
  onPaymentComplete = () => {},
  onHoldSale = () => {},
  onCancel = () => {},
  isProcessing = false,
  customerName = null,
}) {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [showCardDetails, setShowCardDetails] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const change = amountReceived ? parseFloat(amountReceived) - total : 0;
  const isValidPayment = paymentMethod === 'cash' 
    ? change >= 0 
    : cardNumber.length > 0;

  const handlePayment = async () => {
    if (!isValidPayment) {
      setPaymentError(
        paymentMethod === 'cash'
          ? 'Amount received must be greater than or equal to total'
          : 'Please enter valid card details'
      );
      return;
    }

    setPaymentError('');

    try {
      onPaymentComplete({
        paymentMethod,
        amountReceived: paymentMethod === 'cash' ? parseFloat(amountReceived) : total,
        change,
        cardDetails: paymentMethod !== 'cash' ? {
          lastFour: cardNumber.slice(-4),
          name: cardName,
        } : null,
      });

      setPaymentSuccess(true);
      setTimeout(() => {
        setPaymentSuccess(false);
        setAmountReceived('');
        setCardNumber('');
        setCardName('');
        setExpiryDate('');
        setCvv('');
      }, 2000);
    } catch (error) {
      setPaymentError(error.message);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-900 rounded-lg overflow-hidden border border-gray-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-4 border-b border-gray-800">
        <h2 className="text-lg font-bold text-white mb-2">Payment</h2>
        {customerName && (
          <p className="text-sm text-blue-400">Customer: {customerName}</p>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Total Display */}
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-4 border border-blue-700">
          <p className="text-sm text-blue-200 mb-1">Total Amount</p>
          <p className="text-4xl font-bold text-white">${total.toFixed(2)}</p>
        </div>

        {/* Payment Methods */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-300">Payment Method</p>

          <div className="grid grid-cols-3 gap-2">
            {/* Cash */}
            <button
              onClick={() => {
                setPaymentMethod('cash');
                setShowCardDetails(false);
                setPaymentError('');
              }}
              className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                paymentMethod === 'cash'
                  ? 'bg-green-900/30 border-green-600 text-green-400'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-green-600'
              }`}
            >
              <DollarSign className="w-5 h-5" />
              <span className="text-xs font-semibold">Cash</span>
            </button>

            {/* Card */}
            <button
              onClick={() => {
                setPaymentMethod('card');
                setShowCardDetails(true);
                setPaymentError('');
              }}
              className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                paymentMethod === 'card'
                  ? 'bg-blue-900/30 border-blue-600 text-blue-400'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-blue-600'
              }`}
            >
              <CreditCard className="w-5 h-5" />
              <span className="text-xs font-semibold">Card</span>
            </button>

            {/* Mobile Payment */}
            <button
              onClick={() => {
                setPaymentMethod('mobile');
                setShowCardDetails(false);
                setPaymentError('');
              }}
              className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                paymentMethod === 'mobile'
                  ? 'bg-purple-900/30 border-purple-600 text-purple-400'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-purple-600'
              }`}
            >
              <Smartphone className="w-5 h-5" />
              <span className="text-xs font-semibold">Mobile</span>
            </button>
          </div>
        </div>

        {/* Payment Input */}
        {paymentMethod === 'cash' && (
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-300">
              Amount Received
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-gray-400">$</span>
              <input
                type="number"
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-2 bg-gray-800 border border-gray-700 rounded text-white text-lg font-semibold focus:outline-none focus:border-blue-500"
                step="0.01"
              />
            </div>

            {/* Change */}
            {amountReceived && (
              <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Change</p>
                <p
                  className={`text-2xl font-bold ${
                    change >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  ${Math.abs(change).toFixed(2)}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Card Details */}
        {showCardDetails && (
          <CardDetailsForm
            cardNumber={cardNumber}
            setCardNumber={setCardNumber}
            cardName={cardName}
            setCardName={setCardName}
            expiryDate={expiryDate}
            setExpiryDate={setExpiryDate}
            cvv={cvv}
            setCvv={setCvv}
          />
        )}

        {/* Mobile Payment Info */}
        {paymentMethod === 'mobile' && (
          <div className="bg-purple-900/20 border border-purple-700 rounded-lg p-3">
            <p className="text-sm text-purple-300">
              Please scan customer's mobile payment QR code or enter phone number
            </p>
            <input
              type="text"
              placeholder="Phone number or transaction ID"
              className="w-full mt-2 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:border-purple-500"
            />
          </div>
        )}

        {/* Error Message */}
        {paymentError && (
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-3 flex gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-300">{paymentError}</p>
          </div>
        )}

        {/* Success Message */}
        {paymentSuccess && (
          <div className="bg-green-900/20 border border-green-700 rounded-lg p-3 flex gap-2">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-300">Payment processed successfully!</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="border-t border-gray-800 p-4 space-y-2">
        <button
          onClick={handlePayment}
          disabled={isProcessing || !isValidPayment}
          className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-bold text-lg transition-colors flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-6 h-6" />
          {isProcessing ? 'Processing...' : 'Complete Payment'}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onHoldSale}
            disabled={isProcessing}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
          >
            Hold Sale
          </button>

          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Card Details Form Component
 */
function CardDetailsForm({
  cardNumber,
  setCardNumber,
  cardName,
  setCardName,
  expiryDate,
  setExpiryDate,
  cvv,
  setCvv,
}) {
  const [showCVV, setShowCVV] = useState(false);

  const formatCardNumber = (value) => {
    return value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\s/g, '').slice(0, 16);
    setCardNumber(formatCardNumber(value));
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setExpiryDate(value);
  };

  return (
    <div className="space-y-3 bg-blue-900/10 border border-blue-700/30 rounded-lg p-3">
      {/* Card Number */}
      <div>
        <label className="text-xs font-semibold text-gray-300 mb-1 block">
          Card Number
        </label>
        <input
          type="text"
          value={cardNumber}
          onChange={handleCardNumberChange}
          placeholder="1234 5678 9012 3456"
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
          maxLength="19"
        />
      </div>

      {/* Cardholder Name */}
      <div>
        <label className="text-xs font-semibold text-gray-300 mb-1 block">
          Cardholder Name
        </label>
        <input
          type="text"
          value={cardName}
          onChange={(e) => setCardName(e.target.value.toUpperCase())}
          placeholder="John Doe"
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Expiry and CVV */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs font-semibold text-gray-300 mb-1 block">
            Expiry Date
          </label>
          <input
            type="text"
            value={expiryDate}
            onChange={handleExpiryChange}
            placeholder="MM/YY"
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
            maxLength="5"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-300 mb-1 block">
            CVV
          </label>
          <div className="relative">
            <input
              type={showCVV ? 'text' : 'password'}
              value={cvv}
              onChange={(e) => setCvv(e.target.value.slice(0, 4))}
              placeholder="123"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
              maxLength="4"
            />
            <button
              onClick={() => setShowCVV(!showCVV)}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
              type="button"
            >
              {showCVV ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Card Info */}
      <div className="text-xs text-gray-400 bg-gray-800 p-2 rounded border border-gray-700">
        <p>Demo mode - Use any card number starting with 4</p>
      </div>
    </div>
  );
}
