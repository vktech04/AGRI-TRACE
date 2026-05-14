import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import QRScanner from '../components/QRScanner';
import BatchList from '../components/BatchList';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import PaymentModal from '../components/PaymentModal';
import PaymentHistory from '../components/PaymentHistory';

const Dashboard = () => {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [activeTab, setActiveTab] = useState('batches');
  const [qrId, setQrId] = useState('');
  const [qrData, setQrData] = useState(null);
const [showPayment, setShowPayment] = useState(false);
const [selectedBatch, setSelectedBatch] = useState(null);

const handleTotalChange = (e) => {
    const qtyInput = document.querySelector('input[name="quantity"]');
    const rateInput = document.querySelector('input[name="rate"]');
    const qty = parseFloat(qtyInput?.value) || 0;
    const rate = parseFloat(rateInput?.value) || 0;
    const total = qty * rate;
    const totalEl = document.getElementById('totalValue');
    if (totalEl) totalEl.textContent = total.toLocaleString('en-IN');
  };

  const handleBuy = async () => {
    const inputQr = document.getElementById('consumerQrId')?.value;
    if (!inputQr) return alert('Enter QR ID');
    window.location.href = `/pay/${inputQr}`;
  };

const handleVerify = async () => {
    const qrInput = document.getElementById('distributorQr')?.value || qrId;
    const grade = document.getElementById('gradeSelect')?.value;
    if (!qrInput || !grade) return alert('Enter QR ID and grade');
    
    try {
      await axios.post(`/batches/${qrInput}/grade`, { grade });
      alert('Batch graded successfully!');
      fetchBatches();
    } catch (err) {
      alert('Error grading batch');
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await axios.get('/batches');
      setBatches(res.data);
    } catch (err) {
      console.log(err);
    }
  };

const createBatch = async (e) => {   e.preventDefault();    const formData = new FormData(e.target);   try {      const res = await axios.post('/batches', formData, {       headers: {          'Content-Type': 'multipart/form-data',       },    });     alert('✅ Batch created! QR ready.');     setQrData(res.data.qrSvg);     fetchBatches();     e.target.reset();     document.getElementById('totalValue').textContent = '0';    } catch (err) {      alert('❌ ' + (err.response?.data?.msg || 'Error creating batch'));    }  };

  const handleScan = (decodedText) => {
    setQrId(decodedText);
    alert(`✅ QR Scanned: ${decodedText.slice(0,20)}...\nReady to grade!`);
  };

  const onView = (id) => {
    setQrId(id);
  };

const filteredBatches = ['batched', 'graded', 'orders'].includes(activeTab) ? batches.filter(b => b.status?.toLowerCase() === (activeTab === 'orders' ? ['paid', 'cod'] : activeTab))   : batches;

  if (!user) return <div>Loading...</div>;

const stats = user.role === 'Farmer' 
    ? [
        { name: 'Batched', value: batches.filter(b => b.status === 'Created').length, tab: 'batched' },
        { name: 'Orders', value: batches.filter(b => ['Paid', 'COD'].includes(b.status)).length, tab: 'orders' }
      ]
    : [
        { name: 'Batched', value: batches.filter(b => b.status === 'Created').length, tab: 'batched' },
        { name: 'Graded', value: batches.filter(b => b.status === 'Graded').length, tab: 'graded' },
        { name: 'Orders', value: batches.filter(b => ['Paid', 'COD'].includes(b.status)).length, tab: 'orders' }
      ];

return (   <div className="p-8 bg-emerald-50 min-h-screen">
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl shadow-2xl p-12 mb-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{backgroundImage: "url('/assets/images/img1.jpg')"}}></div>
        <h1 className="text-5xl font-bold relative z-10 mb-6">Dashboard - {user.role}</h1>
        <p className="text-2xl relative z-10 opacity-95">Manage your agri supply chain with blockchain transparency</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {stats.map((stat, i) => (
          <button key={i} onClick={() => setActiveTab(stat.tab)} className="bg-white/80 backdrop-blur-md p-8 rounded-2xl shadow-xl border border-green-100 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 cursor-pointer">
            <h3 className="text-xl font-bold text-gray-800 mb-3">{stat.name}</h3>
            <p className="text-4xl font-black text-green-600">{stat.value}</p>
          </button>
        ))}
      </div>

      <div className="flex space-x-4 mb-12 bg-white/50 backdrop-blur-md p-4 rounded-2xl shadow-lg">
        <button onClick={() => setActiveTab('batches')} className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === 'batches' ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg' : 'bg-white shadow-md hover:shadow-lg text-gray-700'}`}>📦 All Batches</button>
        <button onClick={() => setActiveTab('track')} className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === 'track' ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg' : 'bg-white shadow-md hover:shadow-lg text-gray-700'}`}>🔍 Track</button>
      </div>

      {(activeTab === 'graded' || activeTab === 'orders') && (
        <div className="bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-2xl">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => setActiveTab('batches')} className="text-lg font-bold text-blue-600 hover:text-blue-700">← Back to All</button>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent capitalize">{activeTab}</h2>
          </div>
          <BatchList batches={filteredBatches} onView={onView} />
        </div>
      )}

      {activeTab === 'batches' && (
        <div className="space-y-12">
          <div className="bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-2xl">
            <h2 className="text-3xl font-bold mb-8 bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
              {user.role === 'Farmer' ? '🌾 Create Batch' : user.role === 'Distributor' ? '🚚 Distributor Panel' : '🛒 My Orders'}
            </h2>
{user.role === 'Farmer' && (
              <form onSubmit={createBatch} className="grid md:grid-cols-2 gap-8 mb-12">
                <input name="productId" placeholder="Unique Product ID (e.g. apple-001)" className="p-4 border-2 border-gray-200 rounded-2xl focus:border-green-400 focus:ring-2 ring-green-200 transition-all" required />
                <input name="productName" placeholder="Product Name" className="p-4 border-2 border-gray-200 rounded-2xl focus:border-green-400 focus:ring-2 ring-green-200 transition-all" required />
<input name="quantity" type="number" placeholder="Quantity (kg)" onChange={handleTotalChange} className="p-4 border-2 border-gray-200 rounded-2xl focus:border-green-400 focus:ring-2 ring-green-200 transition-all" required />
                <input name="rate" type="number" placeholder="Rate per kg (₹)" onChange={handleTotalChange} className="p-4 border-2 border-gray-200 rounded-2xl focus:border-green-400 focus:ring-2 ring-green-200 transition-all" required />
                <div className="col-span-2 bg-green-50 p-4 rounded-2xl border-2 border-green-200">
                  <p className="text-lg text-green-800">Total Value: <span className="font-bold text-2xl">₹<span id="totalValue">0</span></span></p>
                </div>
                <input type="file" name="image" accept="image/*" className="col-span-2 p-4 border-2 border-gray-200 rounded-2xl bg-gray-50 hover:bg-gray-100 cursor-pointer" />
                <button type="submit" className="col-span-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-6 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl transition-all">🚀 Create Batch</button>
              </form>
            )}
            {user.role === 'Distributor' && (
              <div className="space-y-8">
                <h3 className="text-3xl font-bold mb-6 text-orange-600">🚚 Distributor Panel</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-3">Scan QR to Verify</label>
                    <div className="flex gap-3 mb-6">
                      <QRScanner onScan={handleScan} />
                    </div>
                  </div>
                  <div>
                    <input id="distributorQr" placeholder="Or enter QR ID" className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:border-orange-400 focus:ring-2 ring-orange-200 mb-4" />
                  <select id="gradeSelect" className="w-full p-3 border-2 border-orange-200 rounded-xl mb-4 bg-white">
                    <option>A</option>
                    <option>B</option>
                    <option>C</option>
                    <option>D</option>
                    <option>E</option>
                  </select>
                  <button onClick={handleVerify} className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-4 px-6 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all">✅ Verify & Grade Batch</button>
                  </div>
                </div>

              </div>
            )}
              {/* Buy section for consumer - below form */}
            {user.role === 'Consumer' && (
              <div className="space-y-6 p-8 bg-purple-50 rounded-3xl border-2 border-purple-200">
                <h3 className="text-2xl font-bold text-purple-800">🛒 Buy Product</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <input id="consumerQrId" placeholder="Enter QR ID to buy" className="p-4 border-2 border-gray-200 rounded-2xl focus:border-purple-400" />
                  <button onClick={handleBuy} className="bg-gradient-to-r from-purple-500 to-pink-600 text-white py-4 px-6 rounded-2xl font-bold hover:shadow-xl transition-all whitespace-nowrap">💳 Pay & Buy</button>
                </div>
              </div>
            )}
            <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} batch={selectedBatch} />
            {qrData && (
              <div className="text-center p-8 bg-green-50 rounded-3xl border-4 border-green-200">
                <h3 className="text-2xl font-bold text-green-800 mb-6">✅ New Batch Ready!</h3>
                <QRCodeSVG value={qrData} size={200} className="mx-auto mb-6 border-4 border-green-200 rounded-2xl bg-white p-4 shadow-lg" />
                <p className="text-lg text-green-700">Print/scan this QR for full traceability</p>
              </div>
            )}
          </div>
          <div className="bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-2xl">
            <BatchList batches={batches} onView={onView} />
          </div>
        </div>
      )}

      {activeTab === 'track' && (
        <div className="bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-2xl">
          <h2 className="text-3xl font-bold mb-8 bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent">📍 Track Batch</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <input value={qrId} onChange={(e) => setQrId(e.target.value)} placeholder="Enter QR ID or scan" className="flex-1 p-4 border-2 border-gray-200 rounded-2xl focus:border-blue-400 focus:outline-none focus:ring-2 ring-blue-200 transition-all" />
              <a href={`/track/${qrId}`} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-4 rounded-2xl font-bold hover:shadow-xl transition-all whitespace-nowrap">View Track</a>
            </div>
          </div>
        </div>
      )}

{(activeTab === 'orders' || (activeTab === 'payments' && user.role === 'Consumer')) && (
        <div className="bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-2xl">
          <PaymentHistory />
        </div>
      )}

      <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-2xl mt-12">
        <h3 className="text-2xl font-bold mb-6">📊 Analytics</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={stats}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="url(#gradient)" />
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;

