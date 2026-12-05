import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 30000 });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('agrama_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('agrama_token');
      localStorage.removeItem('agrama_user');
      localStorage.removeItem('agrama_admin');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// User Auth
export const userRegister = (d) => api.post('/auth/user/register', d);
export const userVerifyOTP = (d) => api.post('/auth/user/verify-otp', d);
export const userResendOTP = (d) => api.post('/auth/user/resend-otp', d);
export const userLogin = (d) => api.post('/auth/user/login', d);
export const getUserMe = () => api.get('/auth/user/me');

// Admin Auth
export const adminRegister = (d) => api.post('/auth/admin/register', d);
export const adminLogin = (d) => api.post('/auth/admin/login', d);
export const getAdminMe = () => api.get('/auth/admin/me');

// Issues
export const submitIssue = (formData) => api.post('/issues', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getMyIssues = (params) => api.get('/issues/my', { params });
export const trackIssue = (id) => api.get(`/issues/track/${id}`);
export const getMapIssues = () => api.get('/issues/map');

// Admin Issues
export const adminGetIssues = (params) => api.get('/issues/admin/all', { params });
export const adminUpdateStatus = (id, d) => api.patch(`/issues/admin/${id}/status`, d);
export const adminGetStats = () => api.get('/issues/admin/stats');
export const adminGetBlockchain = () => api.get('/issues/admin/blockchain');

// Admin Management
export const adminGetUsers = (params) => api.get('/admin/users', { params });
export const adminBlockUser = (id, block) => api.patch(`/admin/users/${id}/block`, { block });
export const adminGetVolunteers = () => api.get('/admin/volunteers');
export const adminGetAlerts = () => api.get('/admin/alerts');
export const adminCreateAlert = (d) => api.post('/admin/alerts', d);
export const adminDeleteAlert = (id) => api.delete(`/admin/alerts/${id}`);
export const adminGetResources = () => api.get('/admin/resources');
export const adminCreateResource = (d) => api.post('/admin/resources', d);
export const adminUpdateResource = (id, d) => api.put(`/admin/resources/${id}`, d);
export const adminDeleteResource = (id) => api.delete(`/admin/resources/${id}`);

// Public
export const getPublicAlerts = (village) => api.get(`/admin/public/alerts/${village}`);
export const getPublicResources = (village) => api.get(`/admin/public/resources/${village}`);

// Forum
export const getForumPosts = () => api.get('/forum');
export const createForumPost = (d) => api.post('/forum', d);
export const replyToPost = (id, d) => api.post(`/forum/${id}/reply`, d);
export const likePost = (id) => api.post(`/forum/${id}/like`);

// Volunteer
export const registerVolunteer = (d) => api.post('/admin/volunteer/register', d);

export default api;
