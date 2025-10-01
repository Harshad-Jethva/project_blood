import React, { useState } from 'react';
import { exportReports } from '../../services/apiService';

const ExportReports = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await exportReports();
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to export reports');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Export Reports</h2>
      <button onClick={handleExport} className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>
        {loading ? 'Exporting...' : 'Export Reports'}
      </button>
      {error && <div className="text-red-600">{error}</div>}
      {success && <div className="text-green-600">Reports exported successfully!</div>}
    </div>
  );
};

export default ExportReports;
