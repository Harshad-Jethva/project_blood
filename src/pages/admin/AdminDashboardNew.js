import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
  FaHeart, FaPlus, FaEdit, FaTrash, FaEye, FaCalendarAlt,
  FaMapMarkerAlt, FaUsers, FaChartLine, FaBell, FaCog,
  FaSignOutAlt, FaSearch, FaTimes, FaSave
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

const API_URL = 'http://localhost:5000/api';

const AdminDashboardNew = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [camps, setCamps] = useState([]);
  const [donors, setDonors] = useState([]);
  const [bloodInventory, setBloodInventory] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Modal states
  const [showCampModal, setShowCampModal] = useState(false);
  const [showDonorModal, setShowDonorModal] = useState(false);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  // Form states
  const [campForm, setCampForm] = useState({
    name: '', location: '', address: '', city: '', state: '', pincode: '',
    date: '', startTime: '', endTime: '', description: '',
    contactPerson: '', contactNumber: '', contactEmail: '', targetDonors: 50
  });
  
  const [donorForm, setDonorForm] = useState({
    name: '', email: '', password: '', bloodGroup: 'O+',
    phone: '', address: '', city: '', state: '', pincode: ''
  });
  
  const [inventoryForm, setInventoryForm] = useState({
    bloodGroup: 'O+', units: 0, operation: 'set'
  });

  const token = localStorage.getItem('token');
  const axiosConfig = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchDashboardStats();
    fetchCamps();
    fetchDonors();
    fetchInventory();
  }, []);

  // API Calls
  const fetchDashboardStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/admin/dashboard/stats`, axiosConfig);
      if (res.data.success) {
        setStats(res.data.data.overview);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchCamps = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/admin/camps?limit=100`, axiosConfig);
      if (res.data.success) {
        setCamps(res.data.data);
      }
    } catch (err) {
      showError('Failed to fetch camps');
    } finally {
      setLoading(false);
    }
  };

  const fetchDonors = async () => {
    try {
      const res = await axios.get(`${API_URL}/admin/donors?limit=100`, axiosConfig);
      if (res.data.success) {
        setDonors(res.data.data);
      }
    } catch (err) {
      showError('Failed to fetch donors');
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await axios.get(`${API_URL}/admin/inventory`, axiosConfig);
      if (res.data.success) {
        setBloodInventory(res.data.data);
      }
    } catch (err) {
      showError('Failed to fetch inventory');
    }
  };

  // CRUD Operations - Camps
  const handleCreateCamp = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(`${API_URL}/admin/camps`, campForm, axiosConfig);
      if (res.data.success) {
        showSuccess('Camp created successfully!');
        setShowCampModal(false);
        resetCampForm();
        fetchCamps();
        fetchDashboardStats();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to create camp');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCamp = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.put(`${API_URL}/admin/camps/${editingItem.id}`, campForm, axiosConfig);
      if (res.data.success) {
        showSuccess('Camp updated successfully!');
        setShowCampModal(false);
        setEditingItem(null);
        resetCampForm();
        fetchCamps();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update camp');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCamp = async (id) => {
    if (!window.confirm('Are you sure you want to delete this camp?')) return;
    try {
      setLoading(true);
      const res = await axios.delete(`${API_URL}/admin/camps/${id}`, axiosConfig);
      if (res.data.success) {
        showSuccess('Camp deleted successfully!');
        fetchCamps();
        fetchDashboardStats();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete camp');
    } finally {
      setLoading(false);
    }
  };

  // CRUD Operations - Donors (Users)
  const handleCreateDonor = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(`${API_URL}/admin/users`, {
        ...donorForm,
        role: 'donor'
      }, axiosConfig);
      if (res.data.success) {
        showSuccess('Donor created successfully!');
        setShowDonorModal(false);
        resetDonorForm();
        fetchDonors();
        fetchDashboardStats();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to create donor');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDonor = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const updateData = { ...donorForm };
      delete updateData.password; // Don't update password unless specified
      
      const res = await axios.put(`${API_URL}/admin/donors/${editingItem.id}`, updateData, axiosConfig);
      if (res.data.success) {
        showSuccess('Donor updated successfully!');
        setShowDonorModal(false);
        setEditingItem(null);
        resetDonorForm();
        fetchDonors();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update donor');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDonor = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this donor?')) return;
    try {
      setLoading(true);
      const res = await axios.delete(`${API_URL}/admin/users/${userId}`, axiosConfig);
      if (res.data.success) {
        showSuccess('Donor deleted successfully!');
        fetchDonors();
        fetchDashboardStats();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete donor');
    } finally {
      setLoading(false);
    }
  };

  // CRUD Operations - Inventory
  const handleUpdateInventory = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.put(
        `${API_URL}/admin/inventory/${inventoryForm.bloodGroup}`,
        { units: parseInt(inventoryForm.units), operation: inventoryForm.operation },
        axiosConfig
      );
      if (res.data.success) {
        showSuccess('Inventory updated successfully!');
        setShowInventoryModal(false);
        resetInventoryForm();
        fetchInventory();
        fetchDashboardStats();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update inventory');
    } finally {
      setLoading(false);
    }
  };

  // Helper functions
  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(null), 5000);
  };

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 5000);
  };

  const resetCampForm = () => {
    setCampForm({
      name: '', location: '', address: '', city: '', state: '', pincode: '',
      date: '', startTime: '', endTime: '', description: '',
      contactPerson: '', contactNumber: '', contactEmail: '', targetDonors: 50
    });
  };

  const resetDonorForm = () => {
    setDonorForm({
      name: '', email: '', password: '', bloodGroup: 'O+',
      phone: '', address: '', city: '', state: '', pincode: ''
    });
  };

  const resetInventoryForm = () => {
    setInventoryForm({ bloodGroup: 'O+', units: 0, operation: 'set' });
  };

  const openEditCamp = (camp) => {
    setEditingItem(camp);
    setCampForm({
      name: camp.name,
      location: camp.location,
      address: camp.address || '',
      city: camp.city || '',
      state: camp.state || '',
      pincode: camp.pincode || '',
      date: camp.date?.split('T')[0] || '',
      startTime: camp.startTime || '',
      endTime: camp.endTime || '',
      description: camp.description || '',
      contactPerson: camp.contactPerson || '',
      contactNumber: camp.contactNumber || '',
      contactEmail: camp.contactEmail || '',
      targetDonors: camp.targetDonors || 50
    });
    setShowCampModal(true);
  };

  const openEditDonor = (donor) => {
    setEditingItem(donor);
    setDonorForm({
      name: donor.userName,
      email: donor.userEmail,
      bloodGroup: donor.bloodGroup,
      phone: donor.contactNumber || '',
      address: donor.address || '',
      city: donor.city || '',
      state: donor.state || '',
      pincode: donor.pincode || ''
    });
    setShowDonorModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Notifications */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="fixed top-20 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50"
            >
              {error}
            </motion.div>
          )}
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="fixed top-20 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50"
            >
              {success}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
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
                onClick={logout}
                className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <FaSignOutAlt className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={FaUsers} label="Total Donors" value={stats.totalDonors || 0} color="red" />
          <StatCard icon={FaCalendarAlt} label="Active Camps" value={stats.upcomingCamps || 0} color="blue" />
          <StatCard icon={FaHeart} label="Total Donations" value={stats.totalDonations || 0} color="green" />
          <StatCard icon={FaHeart} label="Blood Units" value={stats.totalBloodUnits || 0} color="purple" />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Overview' },
                { id: 'camps', name: 'Camps' },
                { id: 'donors', name: 'Donors' },
                { id: 'inventory', name: 'Blood Inventory' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-red-500 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow p-6">
          {activeTab === 'overview' && (
            <OverviewTab 
              stats={stats} 
              camps={camps.slice(0, 5)} 
              onAddCamp={() => setShowCampModal(true)}
              onAddDonor={() => setShowDonorModal(true)}
            />
          )}

          {activeTab === 'camps' && (
            <CampsTab 
              camps={camps}
              loading={loading}
              onAdd={() => setShowCampModal(true)}
              onEdit={openEditCamp}
              onDelete={handleDeleteCamp}
            />
          )}

          {activeTab === 'donors' && (
            <DonorsTab 
              donors={donors}
              loading={loading}
              onAdd={() => setShowDonorModal(true)}
              onEdit={openEditDonor}
              onDelete={handleDeleteDonor}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryTab 
              inventory={bloodInventory}
              onUpdate={(bloodGroup) => {
                setInventoryForm({ ...inventoryForm, bloodGroup });
                setShowInventoryModal(true);
              }}
            />
          )}
        </div>

        {/* Modals */}
        <CampModal
          show={showCampModal}
          onClose={() => {
            setShowCampModal(false);
            setEditingItem(null);
            resetCampForm();
          }}
          form={campForm}
          setForm={setCampForm}
          onSubmit={editingItem ? handleUpdateCamp : handleCreateCamp}
          isEditing={!!editingItem}
          loading={loading}
        />

        <DonorModal
          show={showDonorModal}
          onClose={() => {
            setShowDonorModal(false);
            setEditingItem(null);
            resetDonorForm();
          }}
          form={donorForm}
          setForm={setDonorForm}
          onSubmit={editingItem ? handleUpdateDonor : handleCreateDonor}
          isEditing={!!editingItem}
          loading={loading}
        />

        <InventoryModal
          show={showInventoryModal}
          onClose={() => {
            setShowInventoryModal(false);
            resetInventoryForm();
          }}
          form={inventoryForm}
          setForm={setInventoryForm}
          onSubmit={handleUpdateInventory}
          loading={loading}
        />
      </div>
    </div>
  );
};

// Component: StatCard
const StatCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    red: 'bg-red-100 text-red-600',
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow p-6"
    >
      <div className="flex items-center">
        <div className={`p-2 rounded-lg ${colors[color]}`}>
          <Icon className="text-xl" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </motion.div>
  );
};

// Component: OverviewTab
const OverviewTab = ({ stats, camps, onAddCamp, onAddDonor }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Camps</h3>
      <div className="space-y-4">
        {camps.map((camp) => (
          <div key={camp.id} className="flex items-center p-4 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-4">
              <FaCalendarAlt className="text-red-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900">{camp.name}</p>
              <p className="text-sm text-gray-600">{camp.location} • {camp.date?.split('T')[0]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-1 gap-4">
        <button
          onClick={onAddCamp}
          className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50"
        >
          <FaPlus className="text-red-600 mr-3" />
          <span className="font-medium">Create New Camp</span>
        </button>
        <button
          onClick={onAddDonor}
          className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50"
        >
          <FaUsers className="text-red-600 mr-3" />
          <span className="font-medium">Add New Donor</span>
        </button>
      </div>
    </div>
  </div>
);

// Component: CampsTab
const CampsTab = ({ camps, loading, onAdd, onEdit, onDelete }) => (
  <div>
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-lg font-semibold text-gray-900">Blood Donation Camps</h3>
      <button
        onClick={onAdd}
        className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
      >
        <FaPlus className="mr-2" />
        Add Camp
      </button>
    </div>

    {loading ? (
      <div className="text-center py-8">Loading...</div>
    ) : (
      <div className="space-y-4">
        {camps.map((camp) => (
          <div key={camp.id} className="border border-gray-200 rounded-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">{camp.name}</h4>
                <p className="text-gray-600">{camp.description}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                camp.status === 'upcoming' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
              }`}>
                {camp.status}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center">
                <FaCalendarAlt className="text-red-600 mr-2" />
                <span className="text-sm">{camp.date?.split('T')[0]}</span>
              </div>
              <div className="flex items-center">
                <FaMapMarkerAlt className="text-red-600 mr-2" />
                <span className="text-sm">{camp.location}</span>
              </div>
              <div className="flex items-center">
                <FaUsers className="text-red-600 mr-2" />
                <span className="text-sm">{camp.registeredDonors}/{camp.targetDonors}</span>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => onEdit(camp)}
                className="p-2 text-green-600 hover:bg-green-50 rounded"
              >
                <FaEdit />
              </button>
              <button
                onClick={() => onDelete(camp.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// Component: DonorsTab
const DonorsTab = ({ donors, loading, onAdd, onEdit, onDelete }) => (
  <div>
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-lg font-semibold text-gray-900">Donor Management</h3>
      <button
        onClick={onAdd}
        className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
      >
        <FaPlus className="mr-2" />
        Add Donor
      </button>
    </div>

    {loading ? (
      <div className="text-center py-8">Loading...</div>
    ) : (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Donor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Blood Group</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {donors.map((donor) => (
              <tr key={donor.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{donor.userName}</div>
                    <div className="text-sm text-gray-500">{donor.userEmail}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                    {donor.bloodGroup}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {donor.city || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    donor.isEligible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {donor.isEligible ? 'Eligible' : 'Ineligible'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => onEdit(donor)}
                      className="text-green-600 hover:text-green-900"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => onDelete(donor.userId)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

// Component: InventoryTab
const InventoryTab = ({ inventory, onUpdate }) => (
  <div>
    <h3 className="text-lg font-semibold text-gray-900 mb-6">Blood Inventory Management</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {inventory.map((item) => (
        <div key={item.id} className="bg-gray-50 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-semibold text-gray-900">{item.bloodGroup}</h4>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              item.units < 10 ? 'bg-red-100 text-red-800' :
              item.units < 20 ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {item.units < 10 ? 'Critical' : item.units < 20 ? 'Low' : 'Good'}
            </span>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">{item.units} units</div>
          <button
            onClick={() => onUpdate(item.bloodGroup)}
            className="w-full px-3 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700 mt-4"
          >
            Update Stock
          </button>
        </div>
      ))}
    </div>
  </div>
);

// Component: CampModal
const CampModal = ({ show, onClose, form, setForm, onSubmit, isEditing, loading }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{isEditing ? 'Edit Camp' : 'Create New Camp'}</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <FaTimes />
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Camp Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
              <input
                type="text"
                placeholder="Location *"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
              <input
                type="text"
                placeholder="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                placeholder="Pincode"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
              <input
                type="time"
                placeholder="Start Time *"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
              <input
                type="time"
                placeholder="End Time *"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
              <input
                type="number"
                placeholder="Target Donors"
                value={form.targetDonors}
                onChange={(e) => setForm({ ...form, targetDonors: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                placeholder="Contact Person"
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="tel"
                placeholder="Contact Number"
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
            </div>
            <textarea
              placeholder="Description *"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              rows="3"
              required
            />

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : (isEditing ? 'Update' : 'Create')}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

// Component: DonorModal
const DonorModal = ({ show, onClose, form, setForm, onSubmit, isEditing, loading }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{isEditing ? 'Edit Donor' : 'Add New Donor'}</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <FaTimes />
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
              <input
                type="email"
                placeholder="Email *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
                disabled={isEditing}
              />
              {!isEditing && (
                <input
                  type="password"
                  placeholder="Password *"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                  required
                />
              )}
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
              <input
                type="tel"
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                placeholder="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : (isEditing ? 'Update' : 'Create')}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

// Component: InventoryModal
const InventoryModal = ({ show, onClose, form, setForm, onSubmit, loading }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg max-w-md w-full"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Update Inventory</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <FaTimes />
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Blood Group</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Units</label>
              <input
                type="number"
                value={form.units}
                onChange={(e) => setForm({ ...form, units: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                required
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Operation</label>
              <select
                value={form.operation}
                onChange={(e) => setForm({ ...form, operation: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
              >
                <option value="set">Set (Replace current value)</option>
                <option value="add">Add (Increase by value)</option>
              </select>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboardNew;
