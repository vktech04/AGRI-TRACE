import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Farmer');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.msg || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-slate-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl w-full bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-16 space-y-10">
          <div>
            <img src="/assets/images/logo.png" alt="Agri-Trace" className="h-20 mx-auto mb-6 rounded-full ring-4 ring-green-200" />
            <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">Login</h2>
          </div>
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-400 focus:ring-2 ring-green-200 transition-all" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-400 focus:ring-2 ring-green-200 transition-all">
                <option value="Farmer">Farmer</option>
                <option value="Distributor">Distributor</option>
                <option value="Consumer">Consumer</option>
              </select>
            </div>
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input 
                type={showPassword ? 'text' : 'password'} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                className="w-full px-4 py-4 pr-12 border-2 border-gray-200 rounded-2xl focus:border-green-400 focus:ring-2 ring-green-200 transition-all" 
                required 
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                <svg className={`h-5 w-5 ${showPassword ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {showPassword ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243 3 3 0 01-4.243-4.243m0 0a9.99 9.99 0 010 14.686.809.809 0 00.563.742 9.97 9.97 0 003.232.254 9.99 9.99 0 015.172-1.363m-5.172 1.363a9.99 9.99 0 015.172-1.363m0 0a9.97 9.97 0 003.232.254.809.809 0 00.563.742 9.99 9.99 0 014.098 4.098 10.05 10.05 0 001.363 5.172" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  )}
                </svg>
              </button>
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all">Sign In</button>
          </form>
          <div className="text-center">
            <Link to="/register" className="text-green-600 hover:text-green-700 font-medium">Create new account</Link>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:block lg:w-1/2 bg-cover bg-center bg-no-repeat" style={{backgroundImage: "url('/assets/images/manufacturer_default.jpg')"}}>
        <div className="h-full bg-black/30 flex items-center justify-center">
          <div className="text-center text-white p-12">
            <h1 className="text-5xl font-bold mb-6 drop-shadow-2xl">Agri-Trace</h1>
            <p className="text-2xl drop-shadow-lg max-w-md mx-auto">Decentralized AI-powered supply chain transparency from farm to table.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
