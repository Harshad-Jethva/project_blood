import React, { useState } from 'react';
import { addDonor } from '../../services/apiService';

const AddDonor = () => {
  const [form, setForm] = useState({
    name: '',
    bloodGroup: '',
    contactNumber: '',
    email: '',
    city: '',
    state: '',
    lastDonationDate: '',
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
      await addDonor(form);
      setSuccess(true);
      setForm({
        name: '', bloodGroup: '', contactNumber: '', email: '', city: '', state: '', lastDonationDate: '',
      });
    } catch (err) {
      setError(err.message || 'Failed to add donor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Add New Donor</h2>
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
              required={key !== 'lastDonationDate'}
            />
          </div>
        ))}
        <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded" disabled={loading}>
          {loading ? 'Adding...' : 'Add Donor'}
        </button>
        {error && <div className="text-red-600">{error}</div>}
        {success && <div className="text-green-600">Donor added successfully!</div>}
      </form>
    </div>
  );
};

export default AddDonor;
