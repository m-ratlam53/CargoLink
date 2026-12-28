import axios from 'axios';
import { getAuth } from './authService';

const configuredBaseUrl = import.meta.env.VITE_API_URL;
const defaultBaseUrl = import.meta.env.DEV ? 'http://localhost:8080' : '';

const api = axios.create({
  baseURL: configuredBaseUrl || defaultBaseUrl
});

const isAuthRequest = (config) => config?.url?.startsWith('/api/auth/');

api.interceptors.request.use((config) => {
  const auth = getAuth();
  // Login/register are public: never send a (possibly expired) token with them
  if (auth?.token && !isAuthRequest(config)) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

// Session expired or invalid: clear it and send the user back to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isAuthRequest(error.config)) {
      localStorage.removeItem('cargolink_auth');
      window.location.assign('/login?expired=1');
    }
    return Promise.reject(error);
  }
);

export default api;

