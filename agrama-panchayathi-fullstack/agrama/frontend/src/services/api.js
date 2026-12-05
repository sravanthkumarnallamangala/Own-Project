import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('agrama_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const submitComplaint = (data) => api.post('/complaints', data);
export const trackComplaint = (id) => api.get(`/complaints/track/${id}`);
export const getAllComplaints = (params) => api.get('/complaints', { params });
export const updateStatus = (id, data) => api.patch(`/complaints/${id}/status`, data);
export const getStats = () => api.get('/complaints/admin/stats');
export const getBlockchain = () => api.get('/complaints/admin/blockchain');
export const adminLogin = (data) => api.post('/auth/login', data);
export const registerAdmin = (data) => api.post('/auth/register', data);

export default api;
