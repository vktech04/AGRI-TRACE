import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

const PublicTrack = () => {
  const { qrId } = useParams();
  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBatch();
  }, [qrId]);

  const fetchBatch = async () => {
    try {
      const res = await axios.get(`/track/${qrId}`);
      setBatch(res.data);
    } catch (err) {
      setError('Batch not found');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (error || !batch) return <div className="min-h-screen flex items-center justify-center text-red-600 text-2xl">{error}</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-12 mb-8">
          <div className="text-center mb-12">
            <QRCodeSVG value={qrId} size={150} className="mx-auto mb-6 border-4 border-blue-200 rounded-2xl bg-white p-4 shadow-xl" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">Batch Traceability</h1>
            <p className="text-xl text-gray-600">Complete journey from farm to table</p>
          </div>

<div className="grid md:grid-cols-2 gap-12 mb-12">
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-8 rounded-2xl border border-green-200">
                <h3 className="text-2xl font-bold text-green-800 mb-4">📦 Product Details</h3>
                {batch.imageUrl && (
                  <div className="w-full h-48 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl mb-4 border-2 border-green-200 flex items-center justify-center">
                    <span className='text-4xl'>📦</span>
                  </div>
                )}
                <div className="space-y-3 text-lg">
                  <p><span className="font-semibold text-gray-700">Product:</span> {batch.productName}</p>
                  {batch.productId && <p><span className="font-semibold text-gray-700">Product ID:</span> <code className="font-mono bg-green-100 text-green-800 px-3 py-1 rounded text-sm ml-2">{batch.productId}</code></p>}
                  <p><span className="font-semibold text-gray-700">Quantity:</span> {batch.quantity}kg</p>
                  <p><span className="font-semibold text-gray-700">Grade:</span> <span className={`px-3 py-1 rounded-full text-sm font-bold ${batch.grade === 'A' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{batch.grade}</span></p>
                  <p><span className="font-semibold text-gray-700">Status:</span> <span className={`px-3 py-1 rounded-full text-sm font-bold ${batch.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>{batch.status}</span></p>
                  <p><span className="font-semibold text-gray-700">QR ID:</span> <code className="font-mono bg-gray-100 px-3 py-1 rounded text-sm ml-2">{qrId}</code></p>
                </div>
              </div>
            </div>
            <div>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 rounded-2xl border border-blue-200">
                <h3 className="text-2xl font-bold text-blue-800 mb-6">📍 Current Location</h3>
                <div className="text-3xl font-black text-blue-600 bg-blue-100 p-6 rounded-2xl text-center">{batch.currentLocation || 'Farm'}</div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-3xl font-bold mb-8 bg-gradient-to-r from-gray-600 to-gray-800 bg-clip-text text-transparent">⛓️ Blockchain History ({batch.blocks.length} blocks)</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {batch.blocks.map((block, index) => (
                <div key={block._id} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-md hover:shadow-xl transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center font-bold text-white text-lg">
                        #{index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-xl">{block.data.action}</h4>
                        <p className="text-sm text-gray-500">{new Date(block.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    <code className="font-mono text-xs bg-gray-100 px-3 py-1 rounded text-green-700">✓ {block.dataHash.slice(0,16)}...</code>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div><span className="font-semibold text-gray-600">Role:</span> {block.data.role}</div>
                    {block.data.location && <div><span className="font-semibold text-gray-600">Location:</span> {block.data.location}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicTrack;

