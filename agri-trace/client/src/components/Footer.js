import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <div className="bg-gray-900 py-16 px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
<Link to="/" className="flex items-center gap-3 mb-4">
              <img src="/assets/images/logo.png" alt="Agri-Trace" className="h-12" />
            </Link>
            <p className="text-gray-400 text-sm">
              Building trust in every transaction with blockchain-powered agricultural supply chain transparency.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-400 hover:text-green-500 transition-all">Home</Link></li>
              <li><Link to="/login" className="text-gray-400 hover:text-green-500 transition-all">Login</Link></li>
              <li><Link to="/register" className="text-gray-400 hover:text-green-500 transition-all">Register</Link></li>
              <li><Link to="/dashboard" className="text-gray-400 hover:text-green-500 transition-all">Dashboard</Link></li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-white font-bold mb-4">Features</h4>
            <ul className="space-y-2">
              <li><span className="text-gray-400">QR Code Tracking</span></li>
              <li><span className="text-gray-400">Blockchain Records</span></li>
              <li><span className="text-gray-400">AI Analytics</span></li>
              <li><span className="text-gray-400">Secure Payments</span></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-4">Contact</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
<li>📧 info@agri-trace.com</li>
              <li>📞 +91 6361930502</li>
              <li>📍 India</li>
            </ul>
            <div className="flex gap-4 mt-4">
              <a href="#" className="text-gray-400 hover:text-green-500 transition-all text-2xl">📱</a>
              <a href="#" className="text-gray-400 hover:text-green-500 transition-all text-2xl">💬</a>
              <a href="#" className="text-gray-400 hover:text-green-500 transition-all text-2xl">🐦</a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
<p className="text-gray-500 text-sm">© 2026 Agri-Trace. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-gray-400 hover:text-green-500 transition-all text-sm">Privacy Policy</a>
            <a href="#" className="text-gray-400 hover:text-green-500 transition-all text-sm">Terms of Service</a>
            <a href="#" className="text-gray-400 hover:text-green-500 transition-all text-sm">Cookie Policy</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
