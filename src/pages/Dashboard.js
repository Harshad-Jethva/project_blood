import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaHeart, 
  FaCalendarAlt, 
  FaChartLine, 
  FaUser, 
  FaTrophy,
  FaBell,
  FaCog,
  FaSignOutAlt
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useAI } from '../contexts/AIContext';
import ProfileEditModal from '../components/ProfileEditModal';

const Dashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const { healthScore, healthRecommendations } = useAI();
  const [donationHistory, setDonationHistory] = useState([]);
  const [upcomingCamps, setUpcomingCamps] = useState([]);
  const [stats, setStats] = useState({
    totalDonations: 0,
    lastDonation: null,
    nextEligibleDate: null,
    healthScore: 85,
  });
  const [showProfileEdit, setShowProfileEdit] = useState(false);

  useEffect(() => {
    // Mock data for demonstration
    setDonationHistory([
      {
        id: 1,
        date: '2023-12-15',
        location: 'City Blood Bank',
        bloodGroup: 'O+',
        status: 'completed'
      },
      {
        id: 2,
        date: '2023-10-20',
        location: 'Community Center',
        bloodGroup: 'O+',
        status: 'completed'
      },
      {
        id: 3,
        date: '2023-08-15',
        location: 'Medical College',
        bloodGroup: 'O+',
        status: 'completed'
      }
    ]);

    setUpcomingCamps([
      {
        id: 1,
        name: 'Emergency Blood Drive',
        date: '2024-01-25',
        location: 'City Hospital',
        distance: '2.5 km',
        registeredDonors: 45,
        maxCapacity: 80
      },
      {
        id: 2,
        name: 'Community Blood Camp',
        date: '2024-02-05',
        location: 'Community Center',
        distance: '5.1 km',
        registeredDonors: 23,
        maxCapacity: 60
      }
    ]);

    setStats({
      totalDonations: 3,
      lastDonation: '2023-12-15',
      nextEligibleDate: '2024-01-15',
      healthScore: 85,
    });
  }, []);

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.name || 'Donor'}!
              </h1>
              <p className="text-gray-600">Manage your blood donation journey</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:text-red-600">
                <FaBell className="text-xl" />
              </button>
              <button 
                onClick={() => setShowProfileEdit(true)}
                className="p-2 text-gray-600 hover:text-red-600"
                title="Edit Profile"
              >
                <FaCog className="text-xl" />
              </button>
              <button 
                onClick={handleLogout}
                className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <FaSignOutAlt className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <FaHeart className="text-red-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Donations</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalDonations}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <FaChartLine className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Health Score</p>
                <p className="text-2xl font-bold text-gray-900">{stats.healthScore}%</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaCalendarAlt className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Next Eligible</p>
                <p className="text-lg font-bold text-gray-900">
                  {stats.nextEligibleDate ? new Date(stats.nextEligibleDate).toLocaleDateString() : 'Available'}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FaTrophy className="text-purple-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Achievements</p>
                <p className="text-2xl font-bold text-gray-900">5</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Donation History */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-lg shadow p-6"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Donations</h2>
              <div className="space-y-4">
                {donationHistory.map((donation) => (
                  <div key={donation.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <FaHeart className="text-red-600" />
                      </div>
                      <div className="ml-4">
                        <p className="font-medium text-gray-900">{donation.location}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(donation.date).toLocaleDateString()} • {donation.bloodGroup}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                      Completed
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Upcoming Camps */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-lg shadow p-6"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Camps</h2>
              <div className="space-y-4">
                {upcomingCamps.map((camp) => (
                  <div key={camp.id} className="p-4 border border-gray-200 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">{camp.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {new Date(camp.date).toLocaleDateString()} • {camp.location}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{camp.distance}</span>
                      <span className="text-blue-600">{camp.registeredDonors}/{camp.maxCapacity}</span>
                    </div>
                    <button className="w-full mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                      Register
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/blood-group-visualizer"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
            >
              <FaHeart className="text-red-600 mr-3" />
              <span className="font-medium">Blood Group Info</span>
            </Link>
            <Link
              to="/chatbot"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
            >
              <FaUser className="text-red-600 mr-3" />
              <span className="font-medium">AI Assistant</span>
            </Link>
            <Link
              to="/camps"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
            >
              <FaCalendarAlt className="text-red-600 mr-3" />
              <span className="font-medium">Find Camps</span>
            </Link>
          </div>
        </motion.div>

        {/* Profile Edit Modal */}
        {showProfileEdit && (
          <ProfileEditModal
            user={user}
            isOpen={showProfileEdit}
            onClose={() => setShowProfileEdit(false)}
            onUpdate={updateUser}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;