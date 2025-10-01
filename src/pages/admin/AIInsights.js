import React, { useEffect, useState } from 'react';
import { fetchAIInsights } from '../../services/apiService';

const AIInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAIInsights();
        setInsights(data);
      } catch (err) {
        setError(err.message || 'Failed to fetch AI insights');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">AI Insights</h2>
      {loading && <div>Loading insights...</div>}
      {error && <div className="text-red-600">{error}</div>}
      {!loading && !error && (
        <ul className="space-y-2">
          {insights.map((item, idx) => (
            <li key={idx} className="bg-gray-100 p-3 rounded">
              {item.summary || JSON.stringify(item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AIInsights;
