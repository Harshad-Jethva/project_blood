import React from 'react';
import { useData } from '../contexts/DataContext';

const BloodInventory = () => {
  const { bloodInventory, loading, error } = useData();

  if (loading) return <div className="text-center py-4">Loading blood inventory...</div>;
  if (error) return <div className="text-red-500 text-center py-4">{error}</div>;

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6 text-red-700">Blood Inventory</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {bloodGroups.map(group => {
          const inventory = bloodInventory.find(item => item.bloodGroup === group) || { units: 0 };
          const isLow = inventory.units < 5;
          
          return (
            <div 
              key={group} 
              className={`p-4 rounded-lg text-center ${isLow ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}
            >
              <div className="text-2xl font-bold text-gray-800">{group}</div>
              <div className={`text-lg font-semibold ${isLow ? 'text-red-600' : 'text-green-600'}`}>
                {inventory.units} Units
              </div>
              {isLow && (
                <div className="text-xs text-red-500 mt-1">Low Stock</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BloodInventory;
