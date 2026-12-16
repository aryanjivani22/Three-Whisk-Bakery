import axios from 'axios';

const defaultApiUrl = `${window.location.protocol}//${window.location.hostname}:5000/api`;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('three-whisk-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error.response?.data || { message: error.message || 'Unable to reach the server.' }),
);

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (details) => api.post('/auth/register', details),
  me: () => api.get('/auth/me'),
};
export const staffAuthService = {
  login: (credentials) => api.post('/staff-auth/login', credentials),
  me: () => api.get('/staff-auth/me'),
  logout: () => api.post('/staff-auth/logout'),
};
export const staffService = {
  list: () => api.get('/staff'),
  create: (details) => api.post('/staff', details),
  updateStatus: (id, isActive) => api.patch(`/staff/${id}/status`, { isActive }),
};
export const settingsService = {
  get: () => api.get('/settings'),
  update: (settings) => api.put('/settings', settings),
};
export const productService = {
  list: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  listAdmin: (params) => api.get('/products/admin', { params }),
  getAdminById: (id) => api.get(`/products/admin/${id}`),
  create: (formData) => api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id) => api.delete(`/products/${id}`),
};
export const categoryService = {
  list: (params) => api.get('/categories', { params }),
  getById: (id) => api.get(`/categories/${id}`),
  create: (details) => api.post('/categories', details),
  update: (id, details) => api.put(`/categories/${id}`, details),
  remove: (id) => api.delete(`/categories/${id}`),
};
export default api;
