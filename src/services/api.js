import axios from 'axios';

// Backend address comes from VITE_API_URL (set at build time). Empty = same address as the website,
// e.g. a Render rewrite /api/* -> backend, which keeps the login cookie working in every browser.
const API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const api = axios.create({ baseURL: `${API_URL}/api`, withCredentials: true });

api.interceptors.response.use(
  (r) => r,
  (err) => {
    err.userMessage = err.response?.data?.message || 'Cannot reach the server. Is the backend running?';
    return Promise.reject(err);
  }
);

export default api;
