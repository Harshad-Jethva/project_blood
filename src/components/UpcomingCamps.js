import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';

const UpcomingCamps = () => {
  const { upcomingCamps, loading, error } = useData();

  if (loading) return <div className="text-center py-4">Loading upcoming camps...</div>;
  if (error) return <div className="text-red-500 text-center py-4">{error}</div>;

  if (!upcomingCamps || upcomingCamps.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 text-red-700">Upcoming Blood Donation Camps</h2>
        <p className="text-gray-600">No upcoming camps scheduled at the moment. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6 text-red-700">Upcoming Blood Donation Camps</h2>
      <div className="space-y-4">
        {upcomingCamps.map((camp) => (
          <div key={camp.id} className="border-l-4 border-red-500 pl-4 py-2">
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-semibold text-gray-800">{camp.name}</h3>
              <Link to={`/camps/${camp.id}`} className="text-sm text-red-600 hover:underline">View & Register</Link>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center text-sm text-gray-600 gap-2">
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {camp.date}
              </div>
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {camp.location}
              </div>
            </div>
            <p className="mt-1 text-sm text-gray-700">{camp.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingCamps;
