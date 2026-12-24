import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.response.use(
  (r) => r,
  (err) => {
    err.userMessage = err.response?.data?.message || 'Cannot reach the server. Is the backend running?';
    return Promise.reject(err);
  }
);

export default api;
