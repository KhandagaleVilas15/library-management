import api from './api';

export const inventoryService = {
  // Add new book with ISBN lookup
  addBook: async (bookData) => {
    const formData = new FormData();
    Object.keys(bookData).forEach(key => {
      if (bookData[key] !== null && bookData[key] !== undefined) {
        if (key === 'coverImage' && bookData[key] instanceof File) {
          formData.append(key, bookData[key]);
        } else if (Array.isArray(bookData[key])) {
          bookData[key].forEach(item => formData.append(key, item));
        } else {
          formData.append(key, bookData[key]);
        }
      }
    });
    const response = await api.post('/inventory/add-book', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Get all books for inventory
  getInventoryBooks: async (params = {}) => {
    const response = await api.get('/inventory/books', { params });
    return response.data;
  },

  // Update book in inventory
  updateInventoryBook: async (id, bookData) => {
    const formData = new FormData();
    Object.keys(bookData).forEach(key => {
      if (bookData[key] !== null && bookData[key] !== undefined) {
        if (key === 'coverImage' && bookData[key] instanceof File) {
          formData.append(key, bookData[key]);
        } else if (Array.isArray(bookData[key])) {
          bookData[key].forEach(item => formData.append(key, item));
        } else {
          formData.append(key, bookData[key]);
        }
      }
    });
    const response = await api.put(`/inventory/books/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Mark book as lost
  markBookAsLost: async (bookId) => {
    const response = await api.post(`/inventory/books/${bookId}/mark-lost`);
    return response.data;
  },

  // Mark book as damaged
  markBookAsDamaged: async (bookId) => {
    const response = await api.post(`/inventory/books/${bookId}/mark-damaged`);
    return response.data;
  },

  // Perform stock audit
  performStockAudit: async () => {
    const response = await api.post('/inventory/stock-audit');
    return response.data;
  },
};

