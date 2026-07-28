import axios from 'axios';
import toast from 'react-hot-toast';

const rawBaseURL = import.meta.env.VITE_API_BASE_URL || '';
const cleanBaseURL = rawBaseURL.endsWith('/') ? rawBaseURL.slice(0, -1) : rawBaseURL;

const api = axios.create({
  baseURL: cleanBaseURL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: handle errors ──────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.request ? 'No response from server. Check your connection.' : error.message) ||
      'An unexpected error occurred.';

    if (status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      if (!window.location.hash.includes('/login')) {
        window.location.href = '/#/login';
      }
    } else if (!error.config?.silent) {
      toast.error(message);
    }

    return Promise.reject({ message, status, data: error.response?.data });
  }
);

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
  signup:         (data) => api.post('/api/auth/signup', data),
  login:          (data) => api.post('/api/auth/login', data),
  verifyOtp:      (data) => api.post('/api/auth/verify-otp', data),
  resendOtp:      (data) => api.post('/api/auth/resend-otp', data),
  googleLogin:    (data) => api.post('/api/auth/google', data),
  me:             ()     => api.get('/api/auth/me'),
  forgotPassword: (data) => api.post('/api/auth/forgot-password', data),
  resetPassword:  (data) => api.post('/api/auth/reset-password', data),
};

// ─── Ticket API ───────────────────────────────────────────────────────────────
export const ticketAPI = {
  health:       ()           => api.get('/api/ticket/health'),
  getAll:       (search)     => api.get('/api/tickets', { params: search ? { search } : undefined }),
  getById:      (id)         => api.get(`/api/ticket/${id}`),
  create:       (data)       => api.post('/api/ticket', data),
  update:       (id, data)   => api.put(`/api/ticket/${id}`, data),
  remove:       (id)         => api.delete(`/api/ticket/${id}`),
  updateStatus: (id, status) => api.put(`/api/ticket/${id}`, { status }),
};

export const userAPI = {
  getAll: () => api.get('/api/users'),
  update: (id, data) => api.put(`/api/users/${id}`, data),
};

export default api;
