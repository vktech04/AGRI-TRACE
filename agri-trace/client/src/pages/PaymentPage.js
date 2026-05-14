import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const PaymentPage = () => {
  const { qrId } = useParams();
  const navigate = useNavigate();
  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [address, setAddress] = useState('');
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    fetchBatch();
  }, [qrId]);

  const fetchBatch = async () => {
    try {
      const res = await axios.get(`/track/${qrId}`);
      setBatch(res.data);
    } catch (err) {
      alert('Batch not found');
      navigate('/dashboard');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!batch || !address) return alert('Please fill address');

    try {
      await axios.post(`/payments/pay/${batch._id}`, { 
        paymentMethod, 
        address, 
        upiId,
        amount: batch.quantity * 20 
      });
      
      alert(`✅ ${paymentMethod.toUpperCase()} Payment successful for ₹${batch.quantity * 20}! Order placed.`);
      navigate('/dashboard');
    } catch (err) {
      alert('Payment failed: ' + (err.response?.data?.msg || err.message));
    }
  };

  if (loading || !batch) return <div className="min-h-screen flex items-center justify-center text-xl">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 md:p-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">🛒 Complete Purchase</h1>
            <p className="text-xl text-gray-600">Secure checkout for {batch.productName}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-4 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl">
              <div className="w-full h-48 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl shadow-lg flex items-center justify-center">
                <span className='text-5xl'>📦</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold">{batch.productName}</h3>
                <p className="text-lg text-gray-600">{batch.quantity}kg • Grade {batch.grade}</p>
                <p className="text-3xl font-black text-green-600">₹{batch.quantity * 20}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-2xl shadow-md">
              <div>
                <label className="block text-lg font-bold mb-3">📍 Delivery Address *</label>
                <textarea 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  placeholder="Enter your delivery address" 
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:ring-2 ring-purple-200 h-24 resize-none" 
                  required 
                />
              </div>

              <div>
                <label className="block text-lg font-bold mb-3">💳 Payment Method</label>
                <div className="grid md:grid-cols-3 gap-4 text-center p-4 border-2 border-gray-200 rounded-xl">
                  <label className="p-4 hover:bg-gray-50 rounded-xl cursor-pointer transition-all">
                    <input type="radio" value="card" checked={paymentMethod === 'card'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-2 w-5 h-5" />
                    <div>
                      <div className="text-xl font-bold mb-1">💳 Card</div>
                      <div className="text-sm text-gray-600">Credit/Debit</div>
                    </div>
                  </label>
                  <label className="p-4 hover:bg-gray-50 rounded-xl cursor-pointer transition-all">
                    <input type="radio" value="upi" checked={paymentMethod === 'upi'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-2 w-5 h-5" />
                    <div>
                      <div className="text-xl font-bold mb-1">💰 UPI</div>
                      <div className="text-sm text-gray-600">Instant</div>
                    </div>
                  </label>
                  <label className="p-4 hover:bg-gray-50 rounded-xl cursor-pointer transition-all">
                    <input type="radio" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-2 w-5 h-5" />
                    <div>
                      <div className="text-xl font-bold mb-1">📦 COD</div>
                      <div className="text-sm text-gray-600">Cash</div>
                    </div>
                  </label>
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div className="p-4 border-2 border-gray-200 rounded-xl bg-gray-50">
                  <label className="block text-lg font-bold mb-3">Card Details</label>
                  <div className="p-4 border border-gray-300 rounded-xl bg-gray-100 text-center text-gray-500">
                    [DEMO] Card payments work via backend
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div>
                  <label className="block text-lg font-bold mb-2">UPI ID</label>
                  <input 
                    type="text" 
                    value={upiId} 
                    onChange={(e) => setUpiId(e.target.value)} 
                    placeholder="yourupi@paytm" 
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:ring-2 ring-purple-200" 
                  />
                </div>
              )}

              <button 
                type="submit" 
                disabled={!address}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-4 px-8 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now - ₹{batch.quantity * 20}
              </button>
            </form>
          </div>

          <div className="flex justify-end mt-6">
            <button onClick={() => navigate('/dashboard')} className="px-8 py-3 bg-gray-200 text-gray-800 rounded-xl font-bold hover:bg-gray-300 transition-all">
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;

