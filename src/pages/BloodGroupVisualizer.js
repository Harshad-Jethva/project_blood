import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaHeart, 
  FaArrowRight, 
  FaArrowLeft, 
  FaInfoCircle, 
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimes,
  FaPlay,
  FaPause,
  FaRedo,
  FaSearch,
  FaBook,
  FaVideo,
  FaChartBar,
  FaDna,
  FaFlask,
  FaMicroscope, 
  FaHospital,
  FaAmbulance,
  FaUserMd,
  FaDatabase,
  FaSync
} from 'react-icons/fa';
import { useAI } from '../contexts/AIContext';
import { fetchBloodInventory } from '../services/apiService';

const BloodGroupVisualizer = () => {
  const { getBloodCompatibility } = useAI();
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('A+');
  const [hoveredGroup, setHoveredGroup] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [activeTab, setActiveTab] = useState('compatibility');
  const [searchQuery, setSearchQuery] = useState('');
  const [inventory, setInventory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Fetch blood inventory data from the backend
  useEffect(() => {
    const loadInventory = async () => {
      try {
        setIsLoading(true);
        const data = await fetchBloodInventory();
        // apiService normalizes to raw array if wrapped
        const normalized = Array.isArray(data) ? data : (data?.data || []);
        setInventory(normalized);
      } catch (err) {
        console.error('Error fetching inventory:', err);
        setError('Failed to load blood inventory. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    loadInventory();
  }, []);

  // Get available units for a blood group
  const getAvailableUnits = (bloodGroup) => {
    const item = inventory.find(item => item.bloodGroup === bloodGroup);
    return item ? item.units : 0;
  };

  // Get inventory status (low, medium, high)
  const getInventoryStatus = (units) => {
    if (units <= 2) return 'low';
    if (units <= 5) return 'medium';
    return 'high';
  };

  const bloodGroupData = {
    'A+': {
      frequency: '31%',
      canDonateTo: ['A+', 'AB+'],
      canReceiveFrom: ['A+', 'A-', 'O+', 'O-'],
      description: 'Most common blood group in many populations',
      color: '#EF4444',
      rarity: 'common',
    },
    'A-': {
      frequency: '6%',
      canDonateTo: ['A+', 'A-', 'AB+', 'AB-'],
      canReceiveFrom: ['A-', 'O-'],
      description: 'Universal donor for A and AB blood groups',
      color: '#F97316',
      rarity: 'uncommon',
    },
    'B+': {
      frequency: '9%',
      canDonateTo: ['B+', 'AB+'],
      canReceiveFrom: ['B+', 'B-', 'O+', 'O-'],
      description: 'Common in Asian populations',
      color: '#EAB308',
      rarity: 'common',
    },
    'B-': {
      frequency: '2%',
      canDonateTo: ['B+', 'B-', 'AB+', 'AB-'],
      canReceiveFrom: ['B-', 'O-'],
      description: 'Rare blood group, high demand',
      color: '#84CC16',
      rarity: 'rare',
    },
    'AB+': {
      frequency: '3%',
      canDonateTo: ['AB+'],
      canReceiveFrom: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      description: 'Universal recipient, rare blood group',
      color: '#8B5CF6',
      rarity: 'rare',
    },
    'AB-': {
      frequency: '1%',
      canDonateTo: ['AB+', 'AB-'],
      canReceiveFrom: ['A-', 'B-', 'AB-', 'O-'],
      description: 'Rarest blood group, very high demand',
      color: '#EC4899',
      rarity: 'very-rare',
    },
    'O+': {
      frequency: '38%',
      canDonateTo: ['A+', 'B+', 'AB+', 'O+'],
      canReceiveFrom: ['O+', 'O-'],
      description: 'Most common blood group worldwide',
      color: '#DC2626',
      rarity: 'common',
    },
    'O-': {
      frequency: '7%',
      canDonateTo: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      canReceiveFrom: ['O-'],
      description: 'Universal donor, extremely valuable',
      color: '#059669',
      rarity: 'uncommon',
    },
  };

  const emergencyInfo = {
    'A+': 'Emergency: Can receive A+ and O+ blood',
    'A-': 'Emergency: Can receive A- and O- blood',
    'B+': 'Emergency: Can receive B+ and O+ blood',
    'B-': 'Emergency: Can receive B- and O- blood',
    'AB+': 'Emergency: Can receive any blood type',
    'AB-': 'Emergency: Can receive A-, B-, AB-, O- blood',
    'O+': 'Emergency: Can only receive O+ and O- blood',
    'O-': 'Emergency: Can only receive O- blood',
  };

  const healthTips = {
    'A+': [
      'Maintain a balanced diet rich in iron',
      'Stay hydrated before donation',
      'Get adequate rest before donating',
    ],
    'A-': [
      'Consider donating regularly due to rarity',
      'Monitor iron levels',
      'Stay active and healthy',
    ],
    'B+': [
      'Eat iron-rich foods',
      'Avoid fatty foods before donation',
      'Stay well-hydrated',
    ],
    'B-': [
      'Your blood type is in high demand',
      'Consider regular donations',
      'Maintain good health habits',
    ],
    'AB+': [
      'You can receive any blood type',
      'Consider plasma donation',
      'Stay healthy for emergency situations',
    ],
    'AB-': [
      'Your blood type is extremely rare',
      'Consider regular donations',
      'Inform family of your blood type',
    ],
    'O+': [
      'Most common blood type',
      'Great for regular donations',
      'Maintain healthy lifestyle',
    ],
    'O-': [
      'Universal donor - very valuable',
      'Consider regular donations',
      'Your blood saves lives in emergencies',
    ],
  };

  const startAnimation = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 5000);
  };

  const getCompatibilityMatrix = () => {
    const matrix = {};
    bloodGroups.forEach(donor => {
      matrix[donor] = {};
      bloodGroups.forEach(recipient => {
        const compatibility = getBloodCompatibility(donor);
        matrix[donor][recipient] = compatibility?.canDonateTo?.includes(recipient) || false;
      });
    });
    return matrix;
  };

  const compatibilityMatrix = getCompatibilityMatrix();

  // Render loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-red-500 border-opacity-75 mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg">Loading blood inventory data...</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 pt-20 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
          <div className="text-red-500 text-5xl mb-4">
            <FaExclamationTriangle className="mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Data</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg flex items-center mx-auto"
          >
            <FaSync className="mr-2" /> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            AI Blood Group Visualizer
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-6">
            Explore blood group compatibility, learn about donation patterns, and understand 
            the science behind blood matching with our interactive AI-powered visualizer.
          </p>
          <div className="bg-white rounded-lg shadow-md p-4 max-w-4xl mx-auto mb-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <FaDatabase className="mr-2 text-red-500" /> Live Blood Inventory
              </h3>
              <div className="text-sm text-gray-500">
                Updated: {new Date().toLocaleString()}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
              {bloodGroups.map((group) => {
                const units = getAvailableUnits(group);
                const status = getInventoryStatus(units);
                const statusColors = {
                  low: 'bg-red-100 text-red-800',
                  medium: 'bg-yellow-100 text-yellow-800',
                  high: 'bg-green-100 text-green-800'
                };
                
                return (
                  <div 
                    key={group} 
                    className={`p-3 rounded-lg text-center cursor-pointer transition-all duration-200 hover:shadow-md ${
                      selectedBloodGroup === group 
                        ? 'ring-2 ring-red-500 bg-white' 
                        : 'bg-white'
                    }`}
                    onClick={() => setSelectedBloodGroup(group)}
                  >
                    <div className="text-2xl font-bold text-gray-900">{group}</div>
                    <div className={`text-sm font-medium px-2 py-1 rounded-full mt-1 ${statusColors[status]}`}>
                      {units} {units === 1 ? 'Unit' : 'Units'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Blood Group Selection */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex flex-wrap justify-center gap-4">
            {bloodGroups.map((group) => (
              <motion.button
                key={group}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedBloodGroup(group)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  selectedBloodGroup === group
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-red-50 border border-gray-200'
                }`}
                style={{
                  borderColor: selectedBloodGroup === group ? bloodGroupData[group].color : undefined,
                }}
              >
                {group}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Blood Group Info */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="text-center mb-6">
                <motion.div
                  animate={isAnimating ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.5 }}
                  className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4"
                  style={{ backgroundColor: bloodGroupData[selectedBloodGroup].color }}
                >
                  <FaHeart className="text-white text-3xl" />
                </motion.div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Blood Group {selectedBloodGroup}
                </h2>
                <p className="text-gray-600">
                  {bloodGroupData[selectedBloodGroup].description}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Frequency:</span>
                  <span className="font-semibold">{bloodGroupData[selectedBloodGroup].frequency}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Rarity:</span>
                  <span className={`font-semibold px-2 py-1 rounded text-xs ${
                    bloodGroupData[selectedBloodGroup].rarity === 'very-rare' ? 'bg-purple-100 text-purple-800' :
                    bloodGroupData[selectedBloodGroup].rarity === 'rare' ? 'bg-red-100 text-red-800' :
                    bloodGroupData[selectedBloodGroup].rarity === 'uncommon' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {bloodGroupData[selectedBloodGroup].rarity.replace('-', ' ')}
                  </span>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Can Donate To:</h3>
                  <div className="flex flex-wrap gap-2">
                    {bloodGroupData[selectedBloodGroup].canDonateTo.map((group) => (
                      <span
                        key={group}
                        className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Can Receive From:</h3>
                  <div className="flex flex-wrap gap-2">
                    {bloodGroupData[selectedBloodGroup].canReceiveFrom.map((group) => (
                      <span
                        key={group}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Emergency Info:</h3>
                  <p className="text-sm text-gray-600 bg-red-50 p-3 rounded-lg">
                    {emergencyInfo[selectedBloodGroup]}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Center Panel - Compatibility Matrix */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  Compatibility Matrix
                </h3>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startAnimation}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <FaPlay className="inline mr-2" />
                  Animate
                </motion.button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="p-2 text-left">Donor →</th>
                      {bloodGroups.map((group) => (
                        <th key={group} className="p-2 text-center font-semibold">
                          {group}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bloodGroups.map((donor) => (
                      <tr key={donor}>
                        <td className="p-2 font-semibold">{donor}</td>
                        {bloodGroups.map((recipient) => (
                          <td key={recipient} className="p-2">
                            <motion.div
                              whileHover={{ scale: 1.1 }}
                              className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center ${
                                compatibilityMatrix[donor][recipient]
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-200 text-gray-500'
                              }`}
                              animate={
                                isAnimating && compatibilityMatrix[donor][recipient]
                                  ? { scale: [1, 1.3, 1], backgroundColor: ['#10B981', '#059669', '#10B981'] }
                                  : {}
                              }
                            >
                              {compatibilityMatrix[donor][recipient] ? (
                                <FaCheckCircle className="text-sm" />
                              ) : (
                                <FaTimes className="text-sm" />
                              )}
                            </motion.div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Health Tips Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Health Tips for {selectedBloodGroup} Donors
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {healthTips[selectedBloodGroup].map((tip, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="bg-gradient-to-r from-red-50 to-pink-50 p-4 rounded-lg border border-red-100"
                >
                  <div className="flex items-start space-x-3">
                    <FaHeart className="text-red-600 mt-1 flex-shrink-0" />
                    <p className="text-gray-700">{tip}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Educational Content */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8"
        >
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                Learn More About Blood Groups
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveTab('compatibility')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'compatibility'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Compatibility
                </button>
                <button
                  onClick={() => setActiveTab('science')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'science'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Science
                </button>
                <button
                  onClick={() => setActiveTab('donation')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'donation'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Donation
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="prose max-w-none"
              >
                {activeTab === 'compatibility' && (
                  <div>
                    <h4 className="text-xl font-semibold mb-4">Blood Group Compatibility</h4>
                    <p className="text-gray-600 mb-4">
                      Blood group compatibility is determined by the presence or absence of 
                      specific antigens on red blood cells. The ABO system and Rh factor 
                      are the most important blood group systems for transfusion.
                    </p>
                    <ul className="space-y-2 text-gray-600">
                      <li>• <strong>Universal Donor:</strong> O- can donate to all blood types</li>
                      <li>• <strong>Universal Recipient:</strong> AB+ can receive from all blood types</li>
                      <li>• <strong>Rh Factor:</strong> Rh+ can receive Rh+ or Rh-, Rh- can only receive Rh-</li>
                      <li>• <strong>Emergency:</strong> O- is used in emergency situations when blood type is unknown</li>
                    </ul>
                  </div>
                )}

                {activeTab === 'science' && (
                  <div>
                    <h4 className="text-xl font-semibold mb-4">The Science Behind Blood Groups</h4>
                    <p className="text-gray-600 mb-4">
                      Blood groups are inherited characteristics determined by genes. The ABO 
                      blood group system was discovered by Karl Landsteiner in 1901.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h5 className="font-semibold text-blue-900 mb-2">ABO System</h5>
                        <p className="text-blue-800 text-sm">
                          Based on the presence of A and B antigens on red blood cells.
                        </p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <h5 className="font-semibold text-green-900 mb-2">Rh System</h5>
                        <p className="text-green-800 text-sm">
                          Determined by the presence of Rh antigen (D antigen).
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'donation' && (
                  <div>
                    <h4 className="text-xl font-semibold mb-4">Blood Donation Process</h4>
                    <p className="text-gray-600 mb-4">
                      Blood donation is a safe and simple process that takes about an hour 
                      from start to finish.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <span className="text-white font-bold">1</span>
                        </div>
                        <h5 className="font-semibold">Registration</h5>
                        <p className="text-sm text-gray-600">Complete health questionnaire</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <span className="text-white font-bold">2</span>
                        </div>
                        <h5 className="font-semibold">Screening</h5>
                        <p className="text-sm text-gray-600">Quick physical examination</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <span className="text-white font-bold">3</span>
                        </div>
                        <h5 className="font-semibold">Donation</h5>
                        <p className="text-sm text-gray-600">Blood collection (8-10 minutes)</p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default BloodGroupVisualizer; 