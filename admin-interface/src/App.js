import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StaffManagement from './pages/StaffManagement';
import IssueTypes from './pages/IssueTypes';
import PeakHours from './pages/PeakHours';
import Analytics from './pages/Analytics';
import styled from 'styled-components';

const LoadingScreen = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .spinner {
    width: 50px;
    height: 50px;
    border: 4px solid rgba(255,255,255,0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { admin, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <LoadingScreen>
        <div className="spinner" />
      </LoadingScreen>
    );
  }

  if (!isAuthenticated || !admin) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <LoadingScreen>
        <div className="spinner" />
      </LoadingScreen>
    );
  }

  if (!admin) {
    return <Login />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/staff" element={
          <ProtectedRoute><StaffManagement /></ProtectedRoute>
        } />
        <Route path="/issues" element={
          <ProtectedRoute><IssueTypes /></ProtectedRoute>
        } />
        <Route path="/peak-hours" element={
          <ProtectedRoute><PeakHours /></ProtectedRoute>
        } />
        <Route path="/analytics" element={
          <ProtectedRoute><Analytics /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;