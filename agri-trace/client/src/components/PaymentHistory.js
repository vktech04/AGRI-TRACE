import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PaymentHistory = () => {
  const [history, setHistory] = useState([]);
useEffect(() => {
    const fetchHistory = async () => {
      const res = await axios.get('/payments/history');
      setHistory(res.data);
    };
    fetchHistory();
  }, []);

  if (history.length === 0) return <p className="text-gray-500 text-center py-20">No orders yet. Buy some products!</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-600 bg-clip-text text-transparent">💳 Payment History</h2>
      {history.map((order) => (
        <div key={order._id} className="bg-gradient-to-r from-purple-50 to-pink-50 p-8 rounded-3xl shadow-xl border border-purple-200 hover:shadow-2xl transition-all">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl font-bold">{order.productName}</h3>
              <p className="text-lg text-gray-600">Grade {order.grade} • {order.quantity}kg</p>
              <p className="text-xl font-bold text-purple-600">₹{order.quantity * 1000}</p>
            </div>
            <span className={`px-4 py-2 rounded-full font-bold ${order.paymentMethod === 'cod' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
              {order.paymentMethod === 'cod' ? 'COD ✅' : 'PAID ✅'}
            </span>
          </div>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>Farmer: {order.farmer?.name || 'N/A'}</div>
            <div>Grade: {order.grade}</div>
            <div>Payment: {order.paymentMethod || 'N/A'}</div>
            <div>Date: {new Date(order.updatedAt).toLocaleDateString()}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PaymentHistory;

