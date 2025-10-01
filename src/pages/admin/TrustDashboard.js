import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaHeart, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUsers,
  FaChartLine,
  FaShieldAlt,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaSearch,
  FaFilter,
  FaDownload,
  FaUpload,
  FaPrint,
  FaRobot,
  FaLightbulb,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimes
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { useAI } from '../../contexts/AIContext';

const TrustDashboard = () => {
  const { user, logout } = useAuth();
  const { generateInsights, detectAnomalies } = useAI();
  const [activeTab, setActiveTab] = useState('overview');
  const [camps, setCamps] = useState([]);
  const [donors, setDonors] = useState([]);
  const [bloodInventory, setBloodInventory] = useState({});
  const [analytics, setAnalytics] = useState({});
  const [showAddCamp, setShowAddCamp] = useState(false);
  const [showAddDonor, setShowAddDonor] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Mock data for demonstration
  useEffect(() => {
    setCamps([
      {
        id: 1,
        name: 'Emergency Blood Drive',
        date: '2024-01-25',
        location: 'City Hospital',
        status: 'upcoming',
        registeredDonors: 45,
        maxCapacity: 80,
        bloodGroups: ['A+', 'B+', 'O+', 'AB+'],
        description: 'Emergency blood drive to meet urgent hospital requirements',
        contact: '+1-555-123-4567',
        organizer: 'Dr. Sarah Johnson'
      },
      {
        id: 2,
        name: 'Community Blood Camp',
        date: '2024-01-10',
        location: 'Community Center',
        status: 'completed',
        registeredDonors: 78,
        maxCapacity: 80,
        bloodGroups: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
        description: 'Regular community blood donation camp',
        contact: '+1-555-987-6543',
        organizer: 'Maria Garcia'
      },
      {
        id: 3,
        name: 'Corporate Blood Donation',
        date: '2024-01-20',
        location: 'Tech Park',
        status: 'upcoming',
        registeredDonors: 32,
        maxCapacity: 60,
        bloodGroups: ['A+', 'B+', 'O+'],
        description: 'Corporate blood donation drive for employees',
        contact: '+1-555-456-7890',
        organizer: 'John Smith'
      }
    ]);

    setDonors([
      {
        id: 1,
        name: 'Ravi Patel',
        bloodGroup: 'O+',
        lastDonation: '2023-12-15',
        totalDonations: 5,
        status: 'eligible',
        contact: '+91-9876543210',
        email: 'ravi.patel@email.com',
        location: 'Downtown'
      },
      {
        id: 2,
        name: 'Priya Sharma',
        bloodGroup: 'A+',
        lastDonation: '2023-11-20',
        totalDonations: 3,
        status: 'eligible',
        contact: '+91-9876543211',
        email: 'priya.sharma@email.com',
        location: 'Suburbs'
      },
      {
        id: 3,
        name: 'Amit Kumar',
        bloodGroup: 'B+',
        lastDonation: '2024-01-05',
        totalDonations: 2,
        status: 'ineligible',
        contact: '+91-9876543212',
        email: 'amit.kumar@email.com',
        location: 'City Center'
      }
    ]);

    setBloodInventory({
      'A+': { units: 45, status: 'adequate', lastUpdated: '2024-01-15' },
      'A-': { units: 12, status: 'low', lastUpdated: '2024-01-15' },
      'B+': { units: 38, status: 'adequate', lastUpdated: '2024-01-15' },
      'B-': { units: 8, status: 'critical', lastUpdated: '2024-01-15' },
      'O+': { units: 67, status: 'adequate', lastUpdated: '2024-01-15' },
      'O-': { units: 15, status: 'low', lastUpdated: '2024-01-15' },
      'AB+': { units: 22, status: 'adequate', lastUpdated: '2024-01-15' },
      'AB-': { units: 5, status: 'critical', lastUpdated: '2024-01-15' }
    });

    setAnalytics({
      totalDonors: 156,
      totalDonations: 342,
      averageDonationsPerDonor: 2.2,
      retentionRate: 78,
      upcomingCamps: 3,
      completedCamps: 12,
      monthlyGrowth: 15,
      emergencyRequests: 8
    });
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'adequate': return 'text-green-600 bg-green-100';
      case 'low': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      case 'upcoming': return 'text-blue-600 bg-blue-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'eligible': return 'text-green-600 bg-green-100';
      case 'ineligible': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'adequate': return 'Adequate';
      case 'low': return 'Low';
      case 'critical': return 'Critical';
      case 'upcoming': return 'Upcoming';
      case 'completed': return 'Completed';
      case 'eligible': return 'Eligible';
      case 'ineligible': return 'Ineligible';
      default: return status;
    }
  };

  const handleLogout = () => {
    logout();
  };

  const handleAddCamp = () => {
    setShowAddCamp(true);
  };

  const handleAddDonor = () => {
    setShowAddDonor(true);
  };

  const filteredCamps = camps.filter(camp => {
    const matchesSearch = camp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         camp.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || camp.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const filteredDonors = donors.filter(donor => {
    return donor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           donor.bloodGroup.includes(searchQuery) ||
           donor.location.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Trust Admin Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.name || 'Admin'}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:text-red-600">
                <FaBell className="text-xl" />
              </button>
              <button className="p-2 text-gray-600 hover:text-red-600">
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
                <p className="text-sm font-medium text-gray-600">Total Donors</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.totalDonors}</p>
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
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaCalendarAlt className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Camps</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.upcomingCamps}</p>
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
              <div className="p-2 bg-green-100 rounded-lg">
                <FaChartLine className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Retention Rate</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.retentionRate}%</p>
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
                <FaExclamationTriangle className="text-purple-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Emergency Requests</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.emergencyRequests}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Overview', icon: FaChartLine },
                { id: 'camps', name: 'Camps', icon: FaCalendarAlt },
                { id: 'donors', name: 'Donors', icon: FaUsers },
                { id: 'inventory', name: 'Blood Inventory', icon: FaHeart },
                { id: 'analytics', name: 'Analytics', icon: FaChartLine },
                { id: 'ai-insights', name: 'AI Insights', icon: FaRobot }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-red-500 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="mr-2" />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow">
          {activeTab === 'overview' && (
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Activity */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {camps.slice(0, 3).map((camp) => (
                      <div key={camp.id} className="flex items-center p-4 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-4">
                          <FaCalendarAlt className="text-red-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{camp.name}</p>
                          <p className="text-sm text-gray-600">{camp.location} • {camp.date}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(camp.status)}`}>
                          {getStatusText(camp.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 gap-4">
                    <button
                      onClick={handleAddCamp}
                      className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
                    >
                      <FaPlus className="text-red-600 mr-3" />
                      <span className="font-medium">Create New Camp</span>
                    </button>
                    <button
                      onClick={handleAddDonor}
                      className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
                    >
                      <FaUsers className="text-red-600 mr-3" />
                      <span className="font-medium">Add New Donor</span>
                    </button>
                    <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors">
                      <FaDownload className="text-red-600 mr-3" />
                      <span className="font-medium">Export Reports</span>
                    </button>
                    <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors">
                      <FaRobot className="text-red-600 mr-3" />
                      <span className="font-medium">AI Insights</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'camps' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Blood Donation Camps</h3>
                <button
                  onClick={handleAddCamp}
                  className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <FaPlus className="mr-2" />
                  Add Camp
                </button>
              </div>

              {/* Search and Filter */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search camps..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  <option value="all">All Status</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Camps List */}
              <div className="space-y-4">
                {filteredCamps.map((camp) => (
                  <div key={camp.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{camp.name}</h4>
                        <p className="text-gray-600">{camp.description}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(camp.status)}`}>
                        {getStatusText(camp.status)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center">
                        <FaCalendarAlt className="text-red-600 mr-2" />
                        <span className="text-sm">{camp.date}</span>
                      </div>
                      <div className="flex items-center">
                        <FaMapMarkerAlt className="text-red-600 mr-2" />
                        <span className="text-sm">{camp.location}</span>
                      </div>
                      <div className="flex items-center">
                        <FaUsers className="text-red-600 mr-2" />
                        <span className="text-sm">{camp.registeredDonors}/{camp.maxCapacity}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        {camp.bloodGroups.map(group => (
                          <span key={group} className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                            {group}
                          </span>
                        ))}
                      </div>
                      <div className="flex space-x-2">
                        <button className="p-2 text-gray-600 hover:text-blue-600">
                          <FaEye />
                        </button>
                        <button className="p-2 text-gray-600 hover:text-green-600">
                          <FaEdit />
                        </button>
                        <button className="p-2 text-gray-600 hover:text-red-600">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'donors' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Donor Management</h3>
                <button
                  onClick={handleAddDonor}
                  className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <FaPlus className="mr-2" />
                  Add Donor
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search donors..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>

              {/* Donors List */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Donor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Blood Group
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Donation
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Donations
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredDonors.map((donor) => (
                      <tr key={donor.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{donor.name}</div>
                            <div className="text-sm text-gray-500">{donor.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                            {donor.bloodGroup}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(donor.lastDonation).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {donor.totalDonations}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(donor.status)}`}>
                            {getStatusText(donor.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900">
                              <FaEye />
                            </button>
                            <button className="text-green-600 hover:text-green-900">
                              <FaEdit />
                            </button>
                            <button className="text-red-600 hover:text-red-900">
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Blood Inventory Management</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.entries(bloodInventory).map(([group, data]) => (
                  <div key={group} className="bg-gray-50 rounded-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">{group}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(data.status)}`}>
                        {getStatusText(data.status)}
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">{data.units} units</div>
                    <div className="text-sm text-gray-600">Last updated: {new Date(data.lastUpdated).toLocaleDateString()}</div>
                    <div className="mt-4 flex space-x-2">
                      <button className="flex-1 px-3 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700">
                        Add Units
                      </button>
                      <button className="flex-1 px-3 py-2 bg-gray-600 text-white text-sm rounded hover:bg-gray-700">
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Analytics & Reports</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Donation Trends</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Monthly Growth</span>
                      <span className="font-semibold text-green-600">+{analytics.monthlyGrowth}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Retention Rate</span>
                      <span className="font-semibold">{analytics.retentionRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Donations/Donor</span>
                      <span className="font-semibold">{analytics.averageDonationsPerDonor}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Camp Performance</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Completed Camps</span>
                      <span className="font-semibold">{analytics.completedCamps}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Upcoming Camps</span>
                      <span className="font-semibold">{analytics.upcomingCamps}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Donations</span>
                      <span className="font-semibold">{analytics.totalDonations}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai-insights' && (
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">AI-Powered Insights</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <FaRobot className="text-blue-600 mr-2" />
                    <h4 className="text-lg font-semibold text-gray-900">Predictive Analytics</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <FaLightbulb className="text-yellow-500 mr-2" />
                      <span>High demand expected for O- blood group next week</span>
                    </div>
                    <div className="flex items-center">
                      <FaExclamationTriangle className="text-orange-500 mr-2" />
                      <span>Low inventory alert: AB- blood group</span>
                    </div>
                    <div className="flex items-center">
                      <FaCheckCircle className="text-green-500 mr-2" />
                      <span>Optimal camp timing: Weekend afternoons</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <FaShieldAlt className="text-green-600 mr-2" />
                    <h4 className="text-lg font-semibold text-gray-900">Risk Assessment</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <FaExclamationTriangle className="text-red-500 mr-2" />
                      <span>3 donors approaching ineligibility period</span>
                    </div>
                    <div className="flex items-center">
                      <FaCheckCircle className="text-green-500 mr-2" />
                      <span>Inventory levels stable for next 2 weeks</span>
                    </div>
                    <div className="flex items-center">
                      <FaLightbulb className="text-yellow-500 mr-2" />
                      <span>Consider mobile camp for rural areas</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrustDashboard; 