import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Camps from './pages/Camps';
import CampDetails from './pages/CampDetails';
import Contact from './pages/Contact';
import BloodGroupVisualizer from './pages/BloodGroupVisualizer';
import Chatbot from './pages/Chatbot';
import TrustLogin from './pages/admin/TrustLogin';
import TrustDashboard from './pages/admin/TrustDashboard';
import AdminDashboardNew from './pages/admin/AdminDashboardNew';


// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';
import { AIProvider } from './contexts/AIContext';
import { DataProvider } from './contexts/DataContext';

// Styles
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <AIProvider>
          <DataProvider>
          <div className="App min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50">
            <Toaster position="top-right" />
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/camps" element={<Camps />} />
                <Route path="/camps/:id" element={<CampDetails />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/blood-group-visualizer" element={<BloodGroupVisualizer />} />
                <Route path="/chatbot" element={<Chatbot />} />
               
                
                {/* Protected Routes - User Dashboard */}
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute requireAdmin={false}>
                      <Dashboard />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Admin Routes */}
                <Route path="/admin/trust-login" element={<TrustLogin />} />
                <Route 
                  path="/admin/trust-dashboard" 
                  element={
                    <ProtectedRoute requireAdmin={true}>
                      <AdminDashboardNew />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/dashboard" 
                  element={
                    <ProtectedRoute requireAdmin={true}>
                      <AdminDashboardNew />
                    </ProtectedRoute>
                  } 
                />
                
                {/* 404 Route */}
                <Route path="*" element={<Home />} />
              </Routes>
            </main>
            <Footer />
          </div>
          </DataProvider>
        </AIProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
