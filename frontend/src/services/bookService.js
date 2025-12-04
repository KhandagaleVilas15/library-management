import api from './api';

export const bookService = {
  // Get all books with filters
  getBooks: async (params = {}) => {
    const response = await api.get('/books', { params });
    return response.data;
  },

  // Get book by ID
  getBookById: async (id) => {
    const response = await api.get(`/books/${id}`);
    return response.data;
  },

  // Create book (Librarian/Admin)
  createBook: async (bookData) => {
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
    const response = await api.post('/books', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Update book (Librarian/Admin)
  updateBook: async (id, bookData) => {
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
    const response = await api.put(`/books/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Delete book (Admin)
  deleteBook: async (id) => {
    const response = await api.delete(`/books/${id}`);
    return response.data;
  },

  // Add review to book
  addReview: async (bookId, reviewData) => {
    const response = await api.post(`/books/${bookId}/reviews`, reviewData);
    return response.data;
  },

  // Get popular/featured books
  getPopularBooks: async (params = {}) => {
    const response = await api.get('/books/popular/featured', { params });
    return response.data;
  },

  // Search books
  searchBooks: async (query, filters = {}) => {
    const response = await api.get('/books', {
      params: { search: query, ...filters },
    });
    return response.data;
  },
};

