import api from './api';

export const getAdminBookings = async () => {
  const { data } = await api.get('/api/admin/bookings');
  return data;
};

export const getAdminUsers = async () => {
  const { data } = await api.get('/api/admin/users');
  return data;
};

export const getAdminDrivers = async () => {
  const { data } = await api.get('/api/admin/drivers');
  return data;
};

export const getAdminStats = async () => {
  const { data } = await api.get('/api/admin/stats');
  return data;
};

