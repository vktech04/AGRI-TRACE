import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from 'axios';

const stripePromise = loadStripe('pk_test_your_stripe_publishable_key'); // Replace with your Stripe PK

const PaymentForm = ({ batch, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [address, setAddress] = useState('');
  const [upiId, setUpiId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    try {
      // Backend call for payment intent
      const res = await axios.post(`/payments/pay/${batch._id}`, { paymentMethod, address, upiId });
      
      if (paymentMethod === 'card') {
        const { error, paymentIntent } = await stripe.confirmCardPayment(res.data.clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { address }
          }
        });
        
        if (!error) {
          onSuccess('Payment successful! Order placed.');
        } else {
          alert(error.message);
        }
      } else if (paymentMethod === 'upi') {
        onSuccess(`UPI Payment initiated to [demo] for ${batch.quantity * 20} INR. UPI ID: ${upiId}`);
      } else if (paymentMethod === 'cod') {
        onSuccess('COD confirmed! Delivery to ' + address);
      }
    } catch (err) {
      alert('Payment failed: ' + err.response.data.msg);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-bold mb-2">Delivery Address</label>
        <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter delivery address" className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:ring-2 ring-purple-200 h-24 resize-none transition-all" required />
      </div>

      <div>
        <label className="block text-sm font-bold mb-3">Payment Method</label>
        <div className="space-y-3">
          <label className="flex items-center">
            <input type="radio" value="card" checked={paymentMethod === 'card'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3 w-4 h-4" />
            <span className="text-lg font-semibold">💳 Credit/Debit Card</span>
          </label>
          <label className="flex items-center">
            <input type="radio" value="upi" checked={paymentMethod === 'upi'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3 w-4 h-4" />
            <span className="text-lg font-semibold">💰 UPI</span>
          </label>
          <label className="flex items-center">
            <input type="radio" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3 w-4 h-4" />
            <span className="text-lg font-semibold">📦 Cash on Delivery</span>
          </label>
        </div>
      </div>

      {paymentMethod === 'card' && (
        <div>
          <label className="block text-sm font-bold mb-3">Card Details</label>
          <CardElement className="p-4 border-2 border-gray-200 rounded-xl bg-white shadow-sm focus-within:border-purple-400" options={{style: {base: {fontSize: '16px'}}}} />
        </div>
      )}

      {paymentMethod === 'upi' && (
        <div>
          <label className="block text-sm font-bold mb-2">UPI ID</label>
          <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourupi@paytm" className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:ring-2 ring-purple-200 transition-all" />
        </div>
      )}

      <button disabled={!stripe || loading} className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-4 px-8 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed">
        {loading ? 'Processing...' : `Buy Now - ₹${batch.quantity * 20}`}
      </button>
    </form>
  );
};

const PaymentModal = ({ isOpen, onClose, batch }) => {
  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto pb-20">

      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white rounded-t-3xl p-6 md:p-8 border-b border-gray-200">

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-600 bg-clip-text text-transparent">🛒 Complete Purchase</h2>
            <button onClick={onClose} className="text-2xl font-bold text-gray-500 hover:text-gray-700">×</button>
          </div>
<div className="space-y-4 mb-8 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl">
            <div className="flex gap-4">
              {batch.imageUrl ? (
                <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl border-2 border-purple-200 flex items-center justify-center">
                  <span className='text-xl'>📦</span>
                </div>
              ) : (
                <img src="/assets/fake_product.jpg" alt="" className="w-24 h-24 rounded-xl object-cover" />
              )}
              <div>
                <h3 className="text-2xl font-bold">{batch.productName}</h3>
                {batch.productId && (
                  <p className="text-sm text-purple-600 mb-1">ID: <span className="font-mono bg-purple-100 px-2 py-0.5 rounded text-xs">{batch.productId}</span></p>
                )}
                <p className="text-lg text-gray-600">{batch.quantity}kg • Grade {batch.grade}</p>
                <p className="text-xl font-bold text-purple-600">₹{batch.quantity * 20}</p>
              </div>
            </div>
          </div>
        </div>
        <Elements stripe={stripePromise}>
          <div className="px-6 md:px-8 pb-8">
            <PaymentForm batch={batch} onSuccess={(msg) => {
              alert(msg);
              onClose();
              setTimeout(() => window.location.href = '/dashboard', 1500);
            }} />
          </div>

        </Elements>
      </div>
    </div>
  );
};

export default PaymentModal;

