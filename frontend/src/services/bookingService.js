import api from './api';

export const createBooking = async (payload) => {
  const { data } = await api.post('/api/bookings/create', payload);
  return data;
};

export const estimateBooking = async (payload) => {
  const { data } = await api.post('/api/bookings/estimate', payload);
  return data;
};

export const getMyBookings = async () => {
  const { data } = await api.get('/api/bookings/my');
  return data;
};

export const trackBooking = async (id) => {
  const { data } = await api.get(`/api/bookings/${id}/track`);
  return data;
};

