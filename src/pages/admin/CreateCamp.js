import React, { useState } from 'react';
import { createCamp } from '../../services/apiService';

const CreateCamp = () => {
  const [form, setForm] = useState({
    name: '',
    location: '',
    date: '',
    startTime: '',
    endTime: '',
    description: '',
    contactPerson: '',
    contactNumber: '',
    contactEmail: '',
    targetDonors: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await createCamp(form);
      setSuccess(true);
      setForm({
        name: '', location: '', date: '', startTime: '', endTime: '', description: '', contactPerson: '', contactNumber: '', contactEmail: '', targetDonors: '',
      });
    } catch (err) {
      setError(err.message || 'Failed to create camp');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Create New Camp</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ...form fields... */}
        {Object.keys(form).map((key) => (
          <div key={key}>
            <label className="block font-medium mb-1">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</label>
            <input
              type={key.includes('date') ? 'date' : 'text'}
              name={key}
              value={form[key]}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
              required={key !== 'description'}
            />
          </div>
        ))}
        <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded" disabled={loading}>
          {loading ? 'Creating...' : 'Create Camp'}
        </button>
        {error && <div className="text-red-600">{error}</div>}
        {success && <div className="text-green-600">Camp created successfully!</div>}
      </form>
    </div>
  );
};

export default CreateCamp;
