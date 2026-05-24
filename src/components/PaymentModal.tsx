import React, { useState } from 'react';
import { PaymentMode, PaymentRecord, CardMetadata } from '../types';
import { useAppContext } from '../context/AppContext';

interface PaymentModalProps {
  isOpen: boolean;
  bookingId: string;
  customerId: string;
  customerName: string;
  workerId: string;
  workerName: string;
  amount: number;
  onClose: () => void;
  onPaymentSuccess: (payment: PaymentRecord) => void;
}

interface ToastMessage {
  type: 'success' | 'error' | 'info';
  message: string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  bookingId,
  customerId,
  customerName,
  workerId,
  workerName,
  amount,
  onClose,
  onPaymentSuccess,
}) => {
  const { createPayment } = useAppContext();
  const [selectedMode, setSelectedMode] = useState<PaymentMode | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Form states
  const [upiTransactionId, setUpiTransactionId] = useState('');
  const [upiNote, setUpiNote] = useState('');

  const [cardHolderName, setCardHolderName] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cardBrand, setCardBrand] = useState<CardMetadata['cardBrand']>('Visa');

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const validateAndSubmit = async () => {
    setIsSubmitting(true);

    try {
      if (!selectedMode) {
        showToast('error', 'Please select a payment mode');
        setIsSubmitting(false);
        return;
      }

      if (selectedMode === 'cash') {
        // Cash payment - direct completion
        const payment = createPayment({
          bookingId,
          customerId,
          customerName,
          workerId,
          workerName,
          amount,
          paymentMode: 'cash',
          paymentStatus: 'completed',
          paymentDate: new Date().toISOString(),
          transactionId: `CASH_${Date.now()}`,
        });
        showToast('success', '✓ Payment recorded successfully (Cash)');
        onPaymentSuccess(payment);
        setTimeout(() => {
          onClose();
          setSelectedMode(null);
        }, 1500);
        return;
      }

      if (selectedMode === 'upi') {
        // UPI payment validation
        if (!upiTransactionId.trim()) {
          showToast('error', 'Please enter UPI Transaction ID');
          setIsSubmitting(false);
          return;
        }

        if (upiTransactionId.trim().length < 5) {
          showToast('error', 'Transaction ID must be at least 5 characters');
          setIsSubmitting(false);
          return;
        }

        const payment = createPayment({
          bookingId,
          customerId,
          customerName,
          workerId,
          workerName,
          amount,
          paymentMode: 'upi',
          paymentStatus: 'completed',
          paymentDate: new Date().toISOString(),
          transactionId: upiTransactionId.trim(),
          upiMetadata: {
            transactionId: upiTransactionId.trim(),
            paymentNote: upiNote.trim() || undefined,
          },
        });

        showToast('success', '✓ UPI Payment confirmed successfully');
        onPaymentSuccess(payment);
        setTimeout(() => {
          onClose();
          setSelectedMode(null);
          setUpiTransactionId('');
          setUpiNote('');
        }, 1500);
        return;
      }

      if (selectedMode === 'card') {
        // Card payment validation
        if (!cardHolderName.trim()) {
          showToast('error', 'Please enter cardholder name');
          setIsSubmitting(false);
          return;
        }

        if (!cardLast4.trim() || cardLast4.length !== 4 || !/^\d{4}$/.test(cardLast4)) {
          showToast('error', 'Please enter valid last 4 digits of card');
          setIsSubmitting(false);
          return;
        }

        const payment = createPayment({
          bookingId,
          customerId,
          customerName,
          workerId,
          workerName,
          amount,
          paymentMode: 'card',
          paymentStatus: 'completed',
          paymentDate: new Date().toISOString(),
          transactionId: `CARD_${Date.now()}`,
          cardMetadata: {
            cardHolderName: cardHolderName.trim(),
            last4Digits: cardLast4,
            cardBrand,
          },
        });

        showToast('success', '✓ Card Payment processed successfully');
        onPaymentSuccess(payment);
        setTimeout(() => {
          onClose();
          setSelectedMode(null);
          setCardHolderName('');
          setCardLast4('');
          setCardBrand('Visa');
        }, 1500);
        return;
      }
    } catch (error) {
      showToast('error', 'Payment processing failed. Please try again.');
      console.error('Payment error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !isSubmitting) {
      onClose();
      setSelectedMode(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 border-b border-slate-200 bg-white px-6 py-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Complete Payment</h2>
          <button
            onClick={() => !isSubmitting && onClose()}
            disabled={isSubmitting}
            className="text-slate-500 hover:text-slate-700 disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Payment Details */}
          <div className="space-y-2 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Worker</span>
              <span className="font-semibold text-slate-900">{workerName}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Customer</span>
              <span className="font-semibold text-slate-900">{customerName}</span>
            </div>
            <div className="h-px bg-slate-200" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Amount</span>
              <span className="text-2xl font-bold text-emerald-600">₹{amount.toLocaleString()}</span>
            </div>
          </div>

          {/* Payment Mode Selection */}
          {!selectedMode && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">Select Payment Mode</p>

              <button
                onClick={() => setSelectedMode('cash')}
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-4 text-left transition-all hover:border-brand-400 hover:bg-brand-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-xl">
                    💵
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Cash Payment</p>
                    <p className="text-xs text-slate-500">Pay directly to the worker</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setSelectedMode('upi')}
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-4 text-left transition-all hover:border-brand-400 hover:bg-brand-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-xl">
                    📱
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">UPI Payment</p>
                    <p className="text-xs text-slate-500">Fast digital transfer</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setSelectedMode('card')}
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-4 text-left transition-all hover:border-brand-400 hover:bg-brand-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-xl">
                    💳
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Card Payment</p>
                    <p className="text-xs text-slate-500">Visa, Mastercard, RuPay</p>
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Cash Payment */}
          {selectedMode === 'cash' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-200">
                💵 Payment will be marked as complete once confirmed. Ensure cash collection from customer.
              </div>
            </div>
          )}

          {/* UPI Payment */}
          {selectedMode === 'upi' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-700 border border-blue-200">
                📱 Enter the UPI transaction ID to confirm payment received.
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  UPI Transaction ID *
                </label>
                <input
                  type="text"
                  placeholder="e.g., 123456789ABC"
                  value={upiTransactionId}
                  onChange={(e) => setUpiTransactionId(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-slate-100"
                />
                <p className="mt-1 text-xs text-slate-500">Provide the reference number from UPI payment app</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Payment Note (Optional)
                </label>
                <textarea
                  placeholder="e.g., Payment for service on Jan 15, 2026"
                  value={upiNote}
                  onChange={(e) => setUpiNote(e.target.value)}
                  disabled={isSubmitting}
                  rows={2}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-slate-100 resize-none"
                />
              </div>
            </div>
          )}

          {/* Card Payment */}
          {selectedMode === 'card' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-purple-50 p-4 text-sm text-purple-700 border border-purple-200">
                💳 Only metadata is stored. Full card details remain secure.
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Cardholder Name *
                </label>
                <input
                  type="text"
                  placeholder="Name on card"
                  value={cardHolderName}
                  onChange={(e) => setCardHolderName(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Last 4 Digits *
                  </label>
                  <input
                    type="text"
                    placeholder="1234"
                    maxLength={4}
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Card Type *
                  </label>
                  <select
                    value={cardBrand}
                    onChange={(e) => setCardBrand(e.target.value as CardMetadata['cardBrand'])}
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-slate-100"
                  >
                    <option value="Visa">Visa</option>
                    <option value="Mastercard">Mastercard</option>
                    <option value="RuPay">RuPay</option>
                    <option value="American Express">Amex</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Toast Notification */}
          {toast && (
            <div
              className={`rounded-lg px-4 py-3 text-sm font-medium ${
                toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : toast.type === 'error'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}
            >
              {toast.message}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              onClick={() => {
                if (!isSubmitting) {
                  setSelectedMode(null);
                  setUpiTransactionId('');
                  setUpiNote('');
                  setCardHolderName('');
                  setCardLast4('');
                }
              }}
              disabled={isSubmitting}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {selectedMode ? 'Back' : 'Cancel'}
            </button>
            <button
              onClick={validateAndSubmit}
              disabled={isSubmitting || !selectedMode}
              className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Processing...' : 'Confirm Payment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
