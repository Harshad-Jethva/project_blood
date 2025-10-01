import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchBloodInventory, fetchUpcomingCamps, fetchDonationStats } from '../services/apiService';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [bloodInventory, setBloodInventory] = useState([]);
  const [upcomingCamps, setUpcomingCamps] = useState([]);
  const [donationStats, setDonationStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [invRes, campsRes, statsRes] = await Promise.allSettled([
        fetchBloodInventory(),
        fetchUpcomingCamps(),
        fetchDonationStats()
      ]);

      if (invRes.status === 'fulfilled') setBloodInventory(invRes.value);
      if (campsRes.status === 'fulfilled') setUpcomingCamps(campsRes.value);
      if (statsRes.status === 'fulfilled') setDonationStats(statsRes.value);

      if (invRes.status === 'rejected' && campsRes.status === 'rejected' && statsRes.status === 'rejected') {
        setError('Failed to load data. Please try again later.');
      }
    } catch (err) {
      setError('Failed to load data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <DataContext.Provider 
      value={{ 
        bloodInventory, 
        upcomingCamps, 
        donationStats, 
        loading, 
        error,
        refreshData: loadData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
