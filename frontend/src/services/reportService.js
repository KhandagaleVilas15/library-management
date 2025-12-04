import api from './api';

export const reportService = {
  // Get dashboard statistics
  getDashboardStats: async (params = {}) => {
    const response = await api.get('/reports/dashboard', { params });
    return response.data;
  },

  // Get loans report
  getLoansReport: async (params = {}) => {
    const response = await api.get('/reports/loans', {
      params,
      responseType: params.format === 'excel' ? 'blob' : 'json',
    });
    return response.data;
  },

  // Get overdue books report
  getOverdueReport: async () => {
    const response = await api.get('/reports/overdue');
    return response.data;
  },

  // Get member activity report
  getMemberActivityReport: async (params = {}) => {
    const response = await api.get('/reports/member-activity', { params });
    return response.data;
  },

  // Get popular books report
  getPopularBooksReport: async (params = {}) => {
    const response = await api.get('/reports/popular-books', { params });
    return response.data;
  },
};

