import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaHeart, 
  FaMapMarkerAlt, 
  FaCalendarAlt, 
  FaClock,
  FaUsers,
  FaSearch,
  FaPhone,
  FaEnvelope
} from 'react-icons/fa';
import { fetchUpcomingCamps } from '../services/apiService';

const Camps = () => {
  const [camps, setCamps] = useState([]);
  const [filteredCamps, setFilteredCamps] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchUpcomingCamps();
        setCamps(data);
        setFilteredCamps(data);
      } catch (e) {
        setError(e.message || 'Failed to load camps');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    // Filter camps based on search criteria
    let filtered = camps;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(camp => {
        const name = (camp.name || '').toLowerCase();
        const org = (camp.organization || '').toLowerCase();
        const loc = (camp.location || '').toLowerCase();
        return name.includes(q) || org.includes(q) || loc.includes(q);
      });
    }

    // bloodGroups filter is optional; many camps may not include this field
    if (selectedBloodGroup) {
      filtered = filtered.filter(camp =>
        Array.isArray(camp.bloodGroups) && camp.bloodGroups.includes(selectedBloodGroup)
      );
    }

    if (selectedDate) {
      filtered = filtered.filter(camp =>
        camp.date === selectedDate
      );
    }

    if (selectedLocation) {
      filtered = filtered.filter(camp =>
        camp.location.toLowerCase().includes(selectedLocation.toLowerCase())
      );
    }

    setFilteredCamps(filtered);
  }, [camps, searchQuery, selectedBloodGroup, selectedDate, selectedLocation]);

  const handleRegister = (campId) => {
    navigate(`/camps/${campId}`);
  };

  const getStatusColor = (registered, maxCapacity) => {
    const total = maxCapacity || 0;
    const percentage = total > 0 ? (registered / total) * 100 : 0;
    if (percentage >= 90) return 'text-red-600 bg-red-100';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const getStatusText = (registered, maxCapacity) => {
    const total = maxCapacity || 0;
    const percentage = total > 0 ? (registered / total) * 100 : 0;
    if (percentage >= 90) return 'Almost Full';
    if (percentage >= 70) return 'Filling Up';
    return 'Available';
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Find Blood Donation Camps</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover nearby blood donation camps and make a difference in your community
          </p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search camps, organizations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
            </div>

            {/* Blood Group Filter */}
            <div>
              <select
                value={selectedBloodGroup}
                onChange={(e) => setSelectedBloodGroup(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="">All Blood Groups</option>
                {bloodGroups.map(group => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>

            {/* Date Filter */}
            <div>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>

            {/* Location Filter */}
            <div>
              <input
                type="text"
                placeholder="Location"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
          </div>
        </motion.div>

        {/* Results */}
        {loading && (
          <div className="text-center py-12">Loading camps...</div>
        )}
        {error && (
          <div className="text-center py-12 text-red-600">{error}</div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCamps.map((camp, index) => (
            <motion.div
              key={camp.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-lg overflow-hidden"
            >
              {/* Camp Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                      {camp.name}
                      {camp.isUrgent && (
                        <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                          URGENT
                        </span>
                      )}
                    </h3>
                    <p className="text-gray-600">{camp.organization}</p>
                  </div>
                  <div className="text-sm text-gray-600">
                    {camp.city && camp.state ? `${camp.city}, ${camp.state}` : ''}
                  </div>
                </div>

                {/* Camp Details */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center">
                    <FaCalendarAlt className="text-red-600 mr-2" />
                    <span>{new Date(camp.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center">
                    <FaClock className="text-red-600 mr-2" />
                    <span>{camp.startTime} - {camp.endTime}</span>
                  </div>
                  <div className="flex items-center">
                    <FaMapMarkerAlt className="text-red-600 mr-2" />
                    <span>{camp.location}</span>
                  </div>
                  <div className="flex items-center">
                    <FaUsers className="text-red-600 mr-2" />
                    <span>{camp.registeredDonors || 0}/{camp.targetDonors || 0}</span>
                  </div>
                </div>
              </div>

              {/* Camp Body */}
              <div className="p-6">
                <p className="text-gray-700 mb-4">{camp.description}</p>

                {/* Blood Groups (optional) */}
                {Array.isArray(camp.bloodGroups) && camp.bloodGroups.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Blood Groups Needed:</p>
                    <div className="flex flex-wrap gap-2">
                      {camp.bloodGroups.map(group => (
                        <span
                          key={group}
                          className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full"
                        >
                          {group}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Location */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-1">Location:</p>
                  <p className="text-sm text-gray-600">{camp.location}</p>
                  <p className="text-sm text-gray-500">{camp.address}</p>
                </div>

                {/* Contact */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-1">Contact:</p>
                  <div className="flex items-center text-sm text-gray-600 mb-1">
                    <FaPhone className="mr-2" />
                    <span>{camp.contactNumber}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <FaEnvelope className="mr-2" />
                    <span>{camp.contactEmail}</span>
                  </div>
                </div>

                {/* Status and Register Button */}
                <div className="flex justify-between items-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(camp.registeredDonors || 0, camp.targetDonors || 0)}`}>
                    {getStatusText(camp.registeredDonors || 0, camp.targetDonors || 0)}
                  </span>
                  <button
                    onClick={() => handleRegister(camp.id)}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Register
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* No Results */}
        {!loading && !error && filteredCamps.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <FaHeart className="text-gray-400 text-6xl mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No camps found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Camps; 