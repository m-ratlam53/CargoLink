import api from './api';

const STORAGE_KEY = 'cargolink_auth';

export const getAuth = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const loginRequest = async (email, password) => {
  const { data } = await api.post('/api/auth/login', { email, password });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
};

export const registerRequest = async (payload) => {
  const { data } = await api.post('/api/auth/register', payload);
  return data;
};
