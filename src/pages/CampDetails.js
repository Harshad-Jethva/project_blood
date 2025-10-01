import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchCampById, registerForCamp } from '../services/apiService';

const CampDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [camp, setCamp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    bloodGroup: '',
    age: '',
    gender: '',
    city: '',
    notes: ''
  });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchCampById(id);
        setCamp(data);
      } catch (e) {
        setError(e.message || 'Failed to load camp');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);
      await registerForCamp({
        campId: id,
        fullName: form.fullName,
        email: form.email,
        contactNumber: form.contactNumber,
        bloodGroup: form.bloodGroup,
        age: form.age ? Number(form.age) : undefined,
        gender: form.gender || undefined,
        city: form.city || undefined,
        notes: form.notes || undefined
      });
      alert('Registration successful!');
      navigate('/camps');
    } catch (e) {
      setError(e.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-12">Loading...</div>;
  if (error) return <div className="container mx-auto px-4 py-12 text-red-600">{error}</div>;
  if (!camp) return null;

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{camp.name}</h1>
          <p className="text-gray-700 mb-4">{camp.description}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div><strong>Date:</strong> {camp.date}</div>
            <div><strong>Time:</strong> {camp.startTime} - {camp.endTime}</div>
            <div><strong>Location:</strong> {camp.location}</div>
            {camp.address && <div><strong>Address:</strong> {camp.address}</div>}
            <div><strong>Contact:</strong> {camp.contactPerson} ({camp.contactNumber})</div>
            {camp.contactEmail && <div><strong>Email:</strong> {camp.contactEmail}</div>}
            <div><strong>Registered:</strong> {camp.registeredDonors} / {camp.targetDonors || '—'}</div>
            <div><strong>Status:</strong> {camp.status}</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Register for this Camp</h2>
          {error && (
            <div className="mb-4 p-3 rounded bg-red-50 text-red-700 border border-red-200">{error}</div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input name="fullName" value={form.fullName} onChange={handleChange} required className="w-full px-3 py-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required className="w-full px-3 py-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
              <input name="contactNumber" value={form.contactNumber} onChange={handleChange} required className="w-full px-3 py-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
              <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} required className="w-full px-3 py-2 border rounded">
                <option value="">Select</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input type="number" min="18" max="65" name="age" value={form.age} onChange={handleChange} className="w-full px-3 py-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="w-full px-3 py-2 border rounded">
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input name="city" value={form.city} onChange={handleChange} className="w-full px-3 py-2 border rounded" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} className="w-full px-3 py-2 border rounded" rows={3} />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" disabled={submitting} className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-60">
                {submitting ? 'Submitting...' : 'Register'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CampDetails;
