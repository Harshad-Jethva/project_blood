import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Cookies from 'js-cookie';
import { 
  FaHeart, 
  FaEnvelope, 
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
  FaShieldAlt,
  FaBuilding,
  FaInfoCircle
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

const TrustLogin = () => {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in as admin
  useEffect(() => {
    if (isAuthenticated && isAdmin()) {
      navigate('/admin/trust-dashboard');
    }
  }, [isAuthenticated, isAdmin, navigate]);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showCredentials, setShowCredentials] = useState(false);

  // Admin credentials for demonstration
  const adminCredentials = {
    email: 'admin@bloodconnect.com',
    password: 'Admin@123',
    name: 'System Administrator',
    role: 'admin'
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      // Real API authentication
      console.log('Attempting login with:', formData.email);
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email: formData.email,
        password: formData.password
      });

      console.log('Login response:', response.data);

      if (response.data.success) {
        const { user, token } = response.data;
        
        // Check if user has admin role
        if (user.role !== 'admin') {
          setErrors({ general: 'Access denied. Admin privileges required.' });
          setIsLoading(false);
          return;
        }

        // Store token in cookies (persistent across page refreshes)
        Cookies.set('bloodconnect_token', token, { 
          expires: 7, // 7 days
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict'
        });
        
        // Also store in localStorage for backward compatibility
        localStorage.setItem('token', token);
        localStorage.setItem('trustUser', JSON.stringify(user));
        localStorage.setItem('user', JSON.stringify(user));
        
        console.log('Login successful, token stored in cookies and localStorage');
        console.log('Navigating to dashboard...');
        
        // Navigate to trust dashboard
        navigate('/admin/trust-dashboard');
        
        // Reload to update auth context
        window.location.reload();
      } else {
        setErrors({ general: 'Invalid credentials. Please check your email and password.' });
      }
    } catch (error) {
      console.error('Trust login error:', error);
      if (error.response?.status === 401) {
        setErrors({ general: 'Invalid email or password. Make sure admin user exists in database.' });
      } else if (error.response?.data?.message) {
        setErrors({ general: error.response.data.message });
      } else if (error.code === 'ERR_NETWORK') {
        setErrors({ general: 'Cannot connect to server. Please ensure backend is running on port 5000.' });
      } else {
        setErrors({ general: 'Login failed. Error: ' + error.message });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 pt-20">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <Link to="/" className="inline-flex items-center text-red-600 hover:text-red-700 mb-4">
            <FaArrowLeft className="mr-2" />
            Back to Home
          </Link>
          
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
              <FaShieldAlt className="text-white text-xl" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Trust Admin Login</h1>
          <p className="text-gray-600">Access your blood bank management panel</p>
        </motion.div>

        {/* Demo Credentials */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <FaInfoCircle className="text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-800">Demo Credentials</span>
            </div>
            <button
              onClick={() => setShowCredentials(!showCredentials)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              {showCredentials ? 'Hide' : 'Show'}
            </button>
          </div>
          
          {showCredentials && (
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-mono text-blue-700">{adminCredentials.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Password:</span>
                <span className="font-mono text-blue-700">{adminCredentials.password}</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trust Email Address
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your trust email"
                />
              </div>
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pr-10 pl-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            </div>

            {/* General Error */}
            {errors.general && (
              <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                {errors.general}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Signing In...' : 'Access Admin Panel'}
            </button>
          </form>

          {/* Trust Registration Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Want to register your trust?{' '}
              <Link to="/contact" className="text-red-600 hover:text-red-700 font-semibold">
                Contact us here
              </Link>
            </p>
          </div>
        </motion.div>

        {/* Trust Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 bg-white rounded-lg shadow p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FaBuilding className="mr-2 text-red-600" />
            Trust Management Features
          </h3>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-center">
              <FaHeart className="text-red-600 mr-2" />
              <span>Manage blood donation camps</span>
            </div>
            <div className="flex items-center">
              <FaHeart className="text-red-600 mr-2" />
              <span>Track donor information</span>
            </div>
            <div className="flex items-center">
              <FaHeart className="text-red-600 mr-2" />
              <span>Monitor blood inventory</span>
            </div>
            <div className="flex items-center">
              <FaHeart className="text-red-600 mr-2" />
              <span>Generate reports and analytics</span>
            </div>
            <div className="flex items-center">
              <FaHeart className="text-red-600 mr-2" />
              <span>AI-powered insights</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TrustLogin; 