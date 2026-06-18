import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
});

// Add auth token to requests
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('adminToken');
      sessionStorage.removeItem('adminData');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Admin APIs
export const adminAPI = {
  // Dashboard stats
  getDashboardStats: (period = 'day') => 
    API.get(`/admin/dashboard?period=${period}`),

  getRecentActivity: (limit = 10) => 
    API.get(`/admin/recent-activity?limit=${limit}`),

  // Staff management
  getAllStaff: () => API.get('/admin/staff'),
  createStaff: (data) => API.post('/admin/staff', data),
  updateStaff: (id, data) => API.put(`/admin/staff/${id}`, data),
  deleteStaff: (id) => API.delete(`/admin/staff/${id}`),
  updateStaffStatus: (id, status) => API.put(`/admin/staff/${id}/status`, { status }),

  // Issue types
  getIssueTypes: () => API.get('/admin/issue-types'),
  createIssueType: (data) => API.post('/admin/issue-types', data),
  updateIssueType: (id, data) => API.put(`/admin/issue-types/${id}`, data),
  deleteIssueType: (id) => API.delete(`/admin/issue-types/${id}`),

  // Peak hours & analytics
  getPeakHours: (period = 'day') => 
    API.get(`/admin/peak-hours?period=${period}`),

  getAnalytics: (period = 'week') => 
    API.get(`/admin/analytics?period=${period}`),

  getStaffPerformance: () => 
    API.get('/admin/staff-performance'),

  // Export data
  exportData: (type, format = 'json', filters = {}) => 
    API.get(`/export/${type}`, { 
      params: { format, ...filters },
      responseType: format === 'csv' ? 'blob' : 'json'
    }),

  // System settings
  getSystemSettings: () => API.get('/admin/settings'),
  updateSystemSetting: (key, value) => API.put('/admin/settings', { key, value }),

  // Notifications
  getNotifications: (limit = 20) => API.get(`/admin/notifications?limit=${limit}`),
  markNotificationRead: (id) => API.put(`/admin/notifications/${id}/read`),
};

// Export helper for CSV downloads
export const downloadCSV = (blob, filename) => {
  const url = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Export helper for JSON downloads
export const downloadJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export default API;