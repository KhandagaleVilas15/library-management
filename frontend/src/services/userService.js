import api from './api';

export const userService = {
  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData);
    return response.data;
  },

  // Get user borrowing history
  getHistory: async () => {
    const response = await api.get('/users/history');
    return response.data;
  },

  // Get user wishlist
  getWishlist: async () => {
    const response = await api.get('/users/wishlist');
    return response.data;
  },

  // Add book to wishlist
  addToWishlist: async (bookId) => {
    const response = await api.post(`/users/wishlist/${bookId}`);
    return response.data;
  },

  // Remove book from wishlist
  removeFromWishlist: async (bookId) => {
    const response = await api.delete(`/users/wishlist/${bookId}`);
    return response.data;
  },

  // Get all users (Admin/Librarian)
  getUsers: async (params = {}) => {
    const response = await api.get('/users', { params });
    return response.data;
  },

  // Get user by ID (Admin/Librarian)
  getUserById: async (userId) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  // Create user (Admin/Librarian)
  createUser: async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  // Update user (Admin/Librarian)
  updateUser: async (userId, userData) => {
    const response = await api.put(`/users/${userId}`, userData);
    return response.data;
  },
};

