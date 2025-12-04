import api from './api';

export const reservationService = {
  // Get all reservations
  getReservations: async (params = {}) => {
    const response = await api.get('/reservations', { params });
    return response.data;
  },

  // Get current user's reservations
  getMyReservations: async () => {
    const response = await api.get('/reservations/my-reservations');
    return response.data;
  },

  // Create reservation
  createReservation: async (bookId) => {
    const response = await api.post('/reservations', { bookId });
    return response.data;
  },

  // Cancel reservation
  cancelReservation: async (reservationId) => {
    const response = await api.delete(`/reservations/${reservationId}`);
    return response.data;
  },
};

