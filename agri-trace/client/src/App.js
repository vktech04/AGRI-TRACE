import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PublicTrack from './pages/PublicTrack';
import PaymentPage from './pages/PaymentPage';
import ResetPassword from './pages/ResetPassword';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const HomeLanding = () => (
  <div className="min-h-screen">
    {/* Hero Section */}
    <div className="h-screen bg-cover bg-center bg-no-repeat bg-fixed flex items-center justify-center text-white" style={{backgroundImage: "url('/assets/images/bg.jpg')"}}>
      <div className="bg-black/40 backdrop-blur-md p-12 rounded-3xl max-w-4xl text-center shadow-2xl">
        <img src="/assets/images/logo.png" alt="Agri-Trace" className="mx-auto h-32 mb-8 drop-shadow-2xl" />
        <h1 className="text-6xl font-bold mb-6 drop-shadow-2xl">Agri-Trace</h1>
        <p className="text-2xl mb-12 drop-shadow-lg max-w-2xl mx-auto leading-relaxed">Decentralized AI-powered supply chain transparency from farm to table.</p>
        <div className="space-x-6">
          <a href="/register" className="bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-2xl font-bold text-lg shadow-xl transition-all duration-300 transform hover:scale-105">Get Started</a>
          <a href="/login" className="bg-white/20 hover:bg-white/30 text-white px-10 py-4 rounded-2xl font-bold text-lg shadow-xl transition-all duration-300 backdrop-blur-md">Login</a>
        </div>
      </div>
    </div>

    {/* About Section */}
    <div className="bg-gradient-to-br from-green-50 to-emerald-100 py-20 px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-5xl font-bold text-center text-green-800 mb-6">About Agri-Trace</h2>
        <p className="text-xl text-gray-700 text-center max-w-3xl mx-auto leading-relaxed">
          Agri-Trace is a revolutionary blockchain-based agricultural supply chain management system that provides 
          complete transparency from farm to table. Using decentralized ledger technology and AI-powered analytics, we ensure 
          every product's journey is traceable, verifiable, and trustworthy.
        </p>
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-8 rounded-3xl shadow-xl text-center hover:shadow-2xl transition-all">
            <div className="text-6xl mb-4">⛓️</div>
            <h3 className="text-2xl font-bold text-green-800 mb-4">Blockchain</h3>
            <p className="text-gray-600">Immutable records ensure complete transparency and trust in every transaction.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-xl text-center hover:shadow-2xl transition-all">
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-2xl font-bold text-green-800 mb-4">AI-Powered</h3>
            <p className="text-gray-600">Smart analytics for crop prediction, quality grading, and supply optimization.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-xl text-center hover:shadow-2xl transition-all">
            <div className="text-6xl mb-4">📱</div>
            <h3 className="text-2xl font-bold text-green-800 mb-4">Easy to Use</h3>
            <p className="text-gray-600">Simple QR-based tracking accessible to farmers, distributors, and consumers.</p>
          </div>
        </div>
      </div>
    </div>

    {/* Features Section */}
    <div className="bg-white py-20 px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-5xl font-bold text-center text-gray-800 mb-6">Key Features</h2>
        <div className="grid md:grid-cols-2 gap-8 mt-16">
          <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-green-50 to-transparent rounded-2xl">
            <div className="text-4xl">🧑‍🌾</div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">For Farmers</h3>
              <p className="text-gray-600">Create digital batches, generate QR codes, track produce from planting to sale, and get fair pricing.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-orange-50 to-transparent rounded-2xl">
            <div className="text-4xl">🚚</div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">For Distributors</h3>
              <p className="text-gray-600">Verify authenticity, grade products, track shipments in real-time, and ensure quality.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-purple-50 to-transparent rounded-2xl">
            <div className="text-4xl">🛒</div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">For Consumers</h3>
              <p className="text-gray-600">Scan products to view complete journey, verify freshness, and make informed purchasing decisions.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-blue-50 to-transparent rounded-2xl">
            <div className="text-4xl">💳</div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Secure Payments</h3>
              <p className="text-gray-600">Integrated payment gateway with multiple options: Cards, UPI, and Cash on Delivery.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* How It Works */}
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-20 px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-5xl font-bold text-center text-white mb-6">How It Works</h2>
        <div className="flex flex-wrap justify-center gap-8 mt-16">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center text-4xl font-bold text-white mx-auto mb-4">1</div>
            <h3 className="text-xl font-bold text-white">Farmer Creates Batch</h3>
            <p className="text-gray-400 mt-2">Upload product details & generate QR</p>
          </div>
          <div className="text-gray-400 text-4xl self-center">→</div>
          <div className="text-center">
            <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center text-4xl font-bold text-white mx-auto mb-4">2</div>
            <h3 className="text-xl font-bold text-white">Distributor Grades</h3>
            <p className="text-gray-400 mt-2">Verify & assign quality grade</p>
          </div>
          <div className="text-gray-400 text-4xl self-center">→</div>
          <div className="text-center">
            <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center text-4xl font-bold text-white mx-auto mb-4">3</div>
            <h3 className="text-xl font-bold text-white">Consumer Buys</h3>
            <p className="text-gray-400 mt-2">Scan QR & view complete history</p>
          </div>
          <div className="text-gray-400 text-4xl self-center">→</div>
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-4xl font-bold text-white mx-auto mb-4">4</div>
            <h3 className="text-xl font-bold text-white">Full Traceability</h3>
            <p className="text-gray-400 mt-2">Blockchain records all transactions</p>
          </div>
        </div>
      </div>
    </div>

    {/* Stats Section */}
    <div className="bg-green-600 py-16 px-8">
      <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8 text-center">
        <div>
          <p className="text-5xl font-bold text-white">10K+</p>
          <p className="text-green-200 text-lg">Batches Tracked</p>
        </div>
        <div>
          <p className="text-5xl font-bold text-white">500+</p>
          <p className="text-green-200 text-lg">Farmers</p>
        </div>
        <div>
          <p className="text-5xl font-bold text-white">50+</p>
          <p className="text-green-200 text-lg">Distributors</p>
        </div>
        <div>
          <p className="text-5xl font-bold text-white">100%</p>
          <p className="text-green-200 text-lg">Transparent</p>
        </div>
      </div>
    </div>

<Footer />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
          <Navbar />
        <Routes>
            <Route path="/" element={<HomeLanding />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
<Route path="/track/:qrId" element={<PublicTrack />} />
<Route path="/pay/:qrId" element={<PaymentPage />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Routes>

        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
