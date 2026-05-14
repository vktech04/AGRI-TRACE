import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="bg-white/90 backdrop-blur-md shadow-xl border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-3">
            <img src="/assets/images/logo_mini.png" alt="Agri-Trace" className="h-10" />
            <span className="text-xl font-bold text-gray-900 bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">Agri-Trace</span>
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm font-medium text-gray-700 hidden md:inline">
                  {user.name || user.role} Dashboard
                </span>

                <Link to="/dashboard" className="text-sm font-medium text-green-600 hover:text-green-700">Dashboard</Link>
                <button onClick={() => {
                  logout();
                  navigate('/login');
                }} className="text-sm font-medium text-gray-700 hover:text-gray-900 bg-gray-100 px-4 py-2 rounded-xl hover:bg-gray-200 transition-all">Logout</button>

              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-gray-900 bg-gray-100 px-4 py-2 rounded-xl hover:bg-gray-200 transition-all">Login</Link>
                <Link to="/register" className="text-sm font-medium text-green-600 hover:text-green-700 bg-green-100 px-4 py-2 rounded-xl hover:bg-green-200 transition-all">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

