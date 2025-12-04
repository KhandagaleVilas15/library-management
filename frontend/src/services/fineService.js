import api from './api';

export const fineService = {
  // Get all fines
  getFines: async (params = {}) => {
    const response = await api.get('/fines', { params });
    return response.data;
  },

  // Get current user's fines
  getMyFines: async () => {
    const response = await api.get('/fines/my-fines');
    return response.data;
  },

  // Pay a fine
  payFine: async (fineId, paymentData) => {
    const response = await api.post(`/fines/${fineId}/pay`, paymentData);
    return response.data;
  },

  // Waive a fine (Admin/Librarian)
  waiveFine: async (fineId, reason) => {
    const response = await api.post(`/fines/${fineId}/waive`, { reason });
    return response.data;
  },

  // Get payment history
  getPaymentHistory: async () => {
    const response = await api.get('/fines/payment-history');
    return response.data;
  },
};

