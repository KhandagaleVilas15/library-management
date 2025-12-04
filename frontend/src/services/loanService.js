import api from './api';

export const loanService = {
  // Get all loans
  getLoans: async (params = {}) => {
    const response = await api.get('/loans', { params });
    return response.data;
  },

  // Get current user's loans
  getMyLoans: async () => {
    const response = await api.get('/loans/my-loans');
    return response.data;
  },

  // Issue a book (Librarian/Admin)
  issueBook: async (loanData) => {
    const response = await api.post('/loans/issue', loanData);
    return response.data;
  },

  // Return a book (Librarian/Admin)
  returnBook: async (loanId, bookCondition) => {
    const response = await api.post('/loans/return', {
      loanId,
      bookCondition,
    });
    return response.data;
  },

  // Renew a loan
  renewLoan: async (loanId) => {
    const response = await api.post(`/loans/${loanId}/renew`);
    return response.data;
  },
};

