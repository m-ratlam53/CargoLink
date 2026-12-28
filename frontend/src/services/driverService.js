import api from './api';

export const getAvailableBookings = async (latitude, longitude) => {
  const params = {};
  if (latitude != null && longitude != null) {
    params.latitude = latitude;
    params.longitude = longitude;
  }
  const { data } = await api.get('/api/driver/bookings/available', { params });
  return data;
};

export const getMyActiveBookings = async () => {
  const { data } = await api.get('/api/driver/bookings/my-active');
  return data;
};

export const getMyAllBookings = async () => {
  const { data } = await api.get('/api/driver/bookings/my-all');
  return data;
};

export const acceptBooking = async (id) => {
  const { data } = await api.put(`/api/driver/bookings/${id}/accept`);
  return data;
};

export const updateBookingStatus = async (id, status) => {
  const { data } = await api.put(`/api/driver/bookings/${id}/status`, null, {
    params: { status }
  });
  return data;
};

export const getDriverProfile = async () => {
  const { data } = await api.get('/api/driver/profile');
  return data;
};

export const setAvailability = async (available) => {
  const { data } = await api.put('/api/driver/availability', null, {
    params: { available }
  });
  return data;
};
