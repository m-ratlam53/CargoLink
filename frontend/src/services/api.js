import axios from 'axios';
import { getAuth } from './authService';

const configuredBaseUrl = import.meta.env.VITE_API_URL;
const defaultBaseUrl = import.meta.env.DEV ? 'http://localhost:8080' : '';

const api = axios.create({
  baseURL: configuredBaseUrl || defaultBaseUrl
});

api.interceptors.request.use((config) => {
  const auth = getAuth();
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

export default api;

