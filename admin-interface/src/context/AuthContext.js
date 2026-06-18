import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = () => {
      try {
        const token = sessionStorage.getItem('adminToken');
        const storedAdmin = sessionStorage.getItem('adminData');

        if (token && storedAdmin) {
          const parsedAdmin = JSON.parse(storedAdmin);
          setAdmin(parsedAdmin);
          setIsAuthenticated(true);
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        sessionStorage.removeItem('adminToken');
        sessionStorage.removeItem('adminData');
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Token refresh mechanism
  const refreshToken = useCallback(async () => {
    try {
      const token = sessionStorage.getItem('adminToken');
      if (!token) return false;

      const res = await axios.post('/api/auth/refresh', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data?.token) {
        sessionStorage.setItem('adminToken', res.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/admin/login', { email, password });
      const { token, admin } = res.data;

      if (!token || !admin) {
        return { success: false, error: 'Invalid server response' };
      }

      sessionStorage.setItem('adminToken', token);
      sessionStorage.setItem('adminData', JSON.stringify(admin));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setAdmin(admin);
      setIsAuthenticated(true);
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.message || 'Login failed. Please check your credentials.';
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  };

  const logout = useCallback(() => {
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminData');
    delete axios.defaults.headers.common['Authorization'];
    setAdmin(null);
    setIsAuthenticated(false);
    window.location.href = '/';
  }, []);

  const updateAdminData = useCallback((newData) => {
    setAdmin(prev => {
      const updated = { ...prev, ...newData };
      sessionStorage.setItem('adminData', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = {
    admin,
    isAuthenticated,
    loading,
    login,
    logout,
    refreshToken,
    updateAdminData,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};