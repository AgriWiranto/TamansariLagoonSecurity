import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('API Request:', config.method?.toUpperCase(), config.url, {
        hasToken: !!token,
        baseURL: config.baseURL
      });
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('API Response:', response.status, response.config.url);
    }
    return response;
  },
  (error) => {
    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', error.response?.status, error.config?.url, error.message);
    }
    
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
};

// Users API
export const usersAPI = {
  getUsers: (params = {}) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// Team API
export const teamAPI = {
  getTeamMembers: () => api.get('/team'),
  getTeamMember: (id) => api.get(`/team/${id}`),
  createTeamMember: (memberData) => api.post('/team', memberData),
  updateTeamMember: (id, memberData) => api.put(`/team/${id}`, memberData),
  deleteTeamMember: (id) => api.delete(`/team/${id}`),
};

// Contacts API
export const contactsAPI = {
  getContacts: (params = {}) => api.get('/contacts', { params }),
  getContact: (id) => api.get(`/contacts/${id}`),
  createContact: (contactData) => api.post('/contacts', contactData),
  updateContact: (id, contactData) => api.put(`/contacts/${id}`, contactData),
  deleteContact: (id) => api.delete(`/contacts/${id}`),
};

// Invoices API
export const invoicesAPI = {
  getInvoices: (params = {}) => api.get('/invoices', { params }),
  getInvoice: (id) => api.get(`/invoices/${id}`),
  createInvoice: (invoiceData) => api.post('/invoices', invoiceData),
  updateInvoice: (id, invoiceData) => api.put(`/invoices/${id}`, invoiceData),
  deleteInvoice: (id) => api.delete(`/invoices/${id}`),
};

// Calendar API
export const calendarAPI = {
  getEvents: (params = {}) => api.get('/calendar', { params }),
  getEvent: (id) => api.get(`/calendar/${id}`),
  createEvent: (eventData) => api.post('/calendar', eventData),
  updateEvent: (id, eventData) => api.put(`/calendar/${id}`, eventData),
  deleteEvent: (id) => api.delete(`/calendar/${id}`),
};

// FAQ API
export const faqAPI = {
  getFAQs: (params = {}) => api.get('/faq', { params }),
  getFAQ: (id) => api.get(`/faq/${id}`),
  createFAQ: (faqData) => api.post('/faq', faqData),
  updateFAQ: (id, faqData) => api.put(`/faq/${id}`, faqData),
  deleteFAQ: (id) => api.delete(`/faq/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getTransactions: (params = {}) => api.get('/dashboard/transactions', { params }),
  getActivity: (params = {}) => api.get('/dashboard/activity', { params }),
  getChartData: (type, params = {}) => api.get(`/dashboard/charts/${type}`, { params }),
};

// Analytics API
export const analyticsAPI = {
  getOverview: (params = {}) => api.get('/analytics/overview', { params }),
  getChartData: (params = {}) => api.get('/analytics/charts', { params }),
};

// CCTV API
export const cctvAPI = {
  getCameras: () => api.get('/cctv'),
  getCamera: (id) => api.get(`/cctv/${id}`),
  createCamera: (cameraData) => api.post('/cctv', cameraData),
  updateCamera: (id, cameraData) => api.put(`/cctv/${id}`, cameraData),
  deleteCamera: (id) => api.delete(`/cctv/${id}`),
  getCCTVStats: (params = {}) => api.get('/cctv/stats', { params }),
};

// Settings API
export const settingsAPI = {
  getSettings: () => api.get('/settings'),
  getSetting: (key) => api.get(`/settings/${key}`),
  updateSetting: (key, settingData) => api.put(`/settings/${key}`, settingData),
  createSetting: (settingData) => api.post('/settings', settingData),
  deleteSetting: (key) => api.delete(`/settings/${key}`),
};

// Notifications API
export const notificationsAPI = {
  getNotifications: (params = {}) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  getNotificationCount: () => api.get('/notifications/count'),
};

// Security Team API (security department)
export const securityTeamAPI = {
  getMembers: () => api.get('/security-team'),
  getStats: () => api.get('/security-team/stats/overview'),
  addMember: (payload) => api.post('/security-team', payload),
  updateMember: (id, payload) => api.put(`/security-team/${id}`, payload),
  updateStatus: (id, status) => api.patch(`/security-team/${id}/status`, { status }),
  deleteMember: (id) => api.delete(`/security-team/${id}`),
};

// Patrol Management API
export const patrolAPI = {
  // Routes
  getRoutes: () => api.get('/patrol-management/routes-test'), // Using test endpoint
  createRoute: (payload) => api.post('/patrol-management/routes', payload),
  updateRoute: (id, payload) => api.put(`/patrol-management/routes/${id}`, payload),
  deleteRoute: (id) => api.delete(`/patrol-management/routes/${id}`),
  
  // Schedules
  getSchedules: () => api.get('/patrol-management/schedules-test'), // Using test endpoint
  createSchedule: (payload) => api.post('/patrol-management/schedules', payload),
  updateSchedule: (id, payload) => api.put(`/patrol-management/schedules/${id}`, payload),
  updateScheduleStatus: (id, status) => api.patch(`/patrol-management/schedules/${id}/status`, { status }),
  deleteSchedule: (id) => api.delete(`/patrol-management/schedules/${id}`),
  
  // Officers
  getOfficers: () => api.get('/patrol-management/officers-test'), // Using test endpoint
  
  // Logs
  getLogs: (params = {}) => api.get('/patrol-management/logs', { params }),
};

export default api;
