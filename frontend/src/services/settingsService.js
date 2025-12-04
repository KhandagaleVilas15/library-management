import api from './api';

export const settingsService = {
  // Get user settings
  getUserSettings: async () => {
    const response = await api.get('/settings');
    return response.data;
  },

  // Update user settings
  updateUserSettings: async (settings) => {
    const response = await api.put('/settings', settings);
    return response.data;
  },

  // Get system settings (Admin)
  getSystemSettings: async () => {
    const response = await api.get('/settings/system');
    return response.data;
  },

  // Update system settings (Admin)
  updateSystemSettings: async (settings) => {
    const response = await api.put('/settings/system', settings);
    return response.data;
  },

  // Change password
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post('/settings/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

