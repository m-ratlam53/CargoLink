import api from './api';

const STORAGE_KEY = 'cargolink_auth';

export const getAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (e) {
    return null;
  }
};

export const loginRequest = async (email, password) => {
  const { data } = await api.post('/api/auth/login', { email, password });
  return data;
};

export const registerRequest = async (payload) => {
  const { data } = await api.post('/api/auth/register', payload);
  return data;
};
