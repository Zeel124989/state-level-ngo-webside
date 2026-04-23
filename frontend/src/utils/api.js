import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('ngo_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ngo_token');
      localStorage.removeItem('ngo_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updatePassword: (data) => API.put('/auth/update-password', data),
};

// Events
export const eventAPI = {
  getPublic: () => API.get('/events/public'),
  getAll: (params) => API.get('/events', { params }),
  getMy: () => API.get('/events/my-events'),
  getStats: () => API.get('/events/stats'),
  getOne: (id) => API.get(`/events/${id}`),
  create: (formData) => API.post('/events', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => API.put(`/events/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  review: (id, data) => API.patch(`/events/${id}/review`, data),
  toggleHighlight: (id) => API.patch(`/events/${id}/highlight`),
  delete: (id) => API.delete(`/events/${id}`),
};

// Users
export const userAPI = {
  getAll: (params) => API.get('/users', { params }),
  getOne: (id) => API.get(`/users/${id}`),
  create: (data) => API.post('/users', data),
  update: (id, data) => API.put(`/users/${id}`, data),
  delete: (id) => API.delete(`/users/${id}`),
  updateProfile: (data) => API.put('/users/profile', data),
};

// Reports
export const reportAPI = {
  getAll: () => API.get('/reports'),
  getOne: (year, month) => API.get(`/reports/${year}/${month}`),
  generate: (data) => API.post('/reports/generate', data),
};

export default API;
