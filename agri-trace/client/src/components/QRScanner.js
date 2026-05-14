import React, { useEffect, useRef, useState, useCallback } from 'react';
import axios from 'axios';
import { Html5Qrcode } from "html5-qrcode";

const QRScanner = ({ onScan }) => {
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const [status, setStatus] = useState('permission'); // permission, scanning, loading, scanned, error
  const [qrData, setQrData] = useState(null);
  const [batch, setBatch] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorDetails, setErrorDetails] = useState('');
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState(null);

  const config = { fps: 10, qrbox: { width: 250, height: 250 } };

  const createScanner = useCallback(() => {
    if (html5QrCodeRef.current) return html5QrCodeRef.current;
    const element = document.getElementById('reader');
    if (!element) return null;
    const scanner = new Html5Qrcode("reader");
    html5QrCodeRef.current = scanner;
    return scanner;
  }, []);

  const loadCameras = useCallback(async () => {
    try {
      const cams = await Html5Qrcode.getCameras();
      setCameras(cams);
      const rearCam = cams.find(cam => cam.facingMode === 'environment') || cams[0];
      if (rearCam) {
        setSelectedCamera(rearCam.id);
        startWithCamera(rearCam.id);
      } else {
        setErrorMsg('No cameras available');
        setStatus('error');
      }
    } catch (err) {
      console.error('No cameras:', err);
      setErrorMsg('No cameras found or access denied');
      setStatus('error');
    }
  }, []);

  const startWithCamera = useCallback(async (deviceId) => {
    const scanner = createScanner();
    if (!scanner) {
      setTimeout(() => startWithCamera(deviceId), 100);
      return;
    }
    try {
      const stream = await scanner.start(
        { deviceId: { exact: deviceId } },
        config,
        (decodedText, decodedResult) => {
          console.log(`QR scanned: ${decodedText}`);
          if (onScan) onScan(decodedText);
          setStatus('loading');
          setQrData(decodedText);
          axios.get(`http://localhost:5001/api/track/${decodedText}`)
            .then(res => {
              setBatch(res.data);
              setStatus('scanned');
            })
            .catch(err => {
              setErrorMsg('Batch not found');
              setStatus('error');
            });
          scanner.stop().catch(console.error);
        },
        (error) => { }
      );
      scannerRef.current = scanner;
    } catch (err) {
      console.error('Scanner start failed:', err);
      setErrorMsg(`Camera failed: ${err}`);
      setStatus('error');
    }
  }, [createScanner, onScan]);

  useEffect(() => {
    if (status === 'permission') {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(() => {
          setStatus('scanning');
          loadCameras();
        })
        .catch(err => {
          setErrorMsg('Camera access denied. Please allow camera permissions.');
          setStatus('error');
        });
    }
  }, [status, loadCameras]);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  if (status === 'scanned' && batch) {
    return (
      <div className="w-full max-w-md mx-auto p-8 bg-white rounded-3xl shadow-2xl">
        <h2 className="text-2xl font-bold text-green-600 mb-2 text-center">✅ Scan Complete!</h2>
        <div className="bg-emerald-50 p-6 rounded-2xl mb-6">
          <h3 className="font-bold text-lg mb-2">{batch.productName}</h3>
          <p className="text-3xl font-black text-emerald-600">{batch.quantity}kg</p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm mb-6">
          <div className="bg-blue-50 p-4 rounded-xl text-center">
            <span className="font-bold block text-blue-800">{batch.grade}</span>
            <span className="text-xs text-blue-600">Grade</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl text-center">
            <span className="font-bold block text-gray-800">{batch.status}</span>
            <span className="text-xs text-gray-600">Status</span>
          </div>
        </div>
        <p className="text-sm font-mono bg-gray-100 px-3 py-1 rounded text-xs mb-3 text-center">{batch.qrId.slice(0,20)}...</p>
        <a href={`/track/${batch.qrId}`} className="block w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-6 rounded-2xl font-bold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg text-center mb-4">
          Full Trace
        </a>
        <button onClick={() => setStatus('permission')} className="w-full bg-gray-500 text-white py-3 px-6 rounded-2xl font-bold hover:bg-gray-600 transition-all">
          Scan Again
        </button>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="w-full max-w-md mx-auto p-8 bg-red-50 border-2 border-red-200 rounded-2xl">
        <p className="text-xl font-bold mb-2 text-center text-red-600">📷 Camera Error</p>
        <p className="text-sm font-medium mb-2 text-center">{errorMsg}</p>
        <button 
          onClick={() => { setStatus('permission'); setErrorMsg(''); }} 
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-bold hover:bg-blue-700 transition-all mb-4"
        >
          🔄 Retry Camera
        </button>
      </div>
    );
  }

  if (status === 'permission') {
    return (
      <div className="w-full max-w-md mx-auto p-8 bg-blue-50 border-2 border-blue-200 rounded-2xl text-center">
        <p className="text-xl font-bold text-blue-800 mb-4">📷 Camera Permission</p>
        <p className="text-sm text-blue-700 mb-6">Allow camera access to scan QR codes</p>
        <button 
          onClick={() => setStatus('scanning')} 
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 px-6 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all"
        >
          ✅ Allow Camera
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <div id="reader" className="w-full h-64 border-4 border-dashed border-green-300 rounded-2xl bg-gradient-to-b from-green-50 to-emerald-50 mb-4"></div>
      <p className="text-lg font-bold text-gray-800 text-center">Scan Product QR</p>
      <p className="text-sm text-gray-600 text-center">
        Hold steady near QR code
      </p>
    </div>
  );
};

export default QRScanner;
