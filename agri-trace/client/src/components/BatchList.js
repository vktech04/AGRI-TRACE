import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

const BatchList = ({ batches, onView }) => {
  const getProductImage = (productName) => {
    if (!productName) return '/assets/fake_product.jpg';
    const productMap = {
      'apple': '/assets/images/apple.jpg',
      'orange': '/assets/images/orange.jpg',
      'oranges': '/assets/images/orange.jpg',
      'strawberry': '/assets/images/strawberry.jpg',
      'spinach': '/assets/images/spinach.jpg',
      'beetroot': '/assets/images/beetroot.webp',
      'wheat': '/assets/images/dashboard/wheat.avif',
      'grapes': '/assets/images/grapes.jpg',
    };
    const lowerName = productName.toLowerCase();
    const imgKey = Object.keys(productMap).find(key => lowerName.includes(key));
    return imgKey ? productMap[imgKey] : '/assets/fake_product.jpg';
  };

  return (
    <div className='space-y-6'>
      {batches.length === 0 ? (
        <div className='text-center py-20 bg-gray-50 rounded-3xl'>
          <p className='text-2xl text-gray-500 mb-4'>No batches</p>
        </div>
      ) : (
        batches.map((batch) => (
          <div key={batch.qrId} className='bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-green-100 hover:shadow-3xl transition-all group'>
            <div className='flex flex-col lg:flex-row gap-6'>
              <div className='flex-1'>
                <h3 className='text-2xl font-bold text-gray-900 mb-2'>{batch.productName}</h3>
                {batch.productId && (
                  <p className='text-sm text-gray-500 mb-2'>Product ID: <code className='font-mono bg-green-100 text-green-800 px-2 py-1 rounded text-xs'>{batch.productId}</code></p>
                )}
                <div className='flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4'>
                  <span>📦 {batch.quantity}kg</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${batch.grade === 'A' ? 'bg-green-100 text-green-800' : batch.grade === 'B' ? 'bg-yellow-100 text-yellow-800' : 'bg-orange-100 text-orange-800'}`}>
                    {batch.grade} Grade
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${batch.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : batch.status === 'Delivered' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                    {batch.status}
                  </span>
                </div>
                <p className='text-sm text-gray-500 mb-4'>QR ID: <code className='font-mono bg-gray-100 px-2 py-1 rounded text-xs'>{batch.qrId.slice(0,20)}...</code></p>
                <p className='text-sm text-gray-500 mb-2'>Blocks: {batch.blocks.length}</p>
              </div>
              {batch.status !== 'orders' && (
                <div className='flex flex-col items-center gap-4'>
                  <a href={`/track/${batch.qrId}`} target='_blank' rel='noopener noreferrer' className='block w-full text-center'>
                    <QRCodeSVG value={batch.qrId} size={120} level='L' className='border-2 border-green-200 rounded-xl p-2 bg-white shadow-lg cursor-pointer hover:shadow-xl transition-all mx-auto' />
                    <button className='w-full mt-2 text-sm bg-green-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-green-700 transition-all'>View Track</button>
                  </a>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default BatchList;
