import api from './api';

export const aiService = {
  // AI-powered natural language search
  search: async (query) => {
    const response = await api.post('/ai/search', { query });
    return response.data;
  },

  // Get personalized recommendations
  getRecommendations: async () => {
    const response = await api.get('/ai/recommendations');
    return response.data;
  },

  // Chatbot assistance
  chat: async (message) => {
    const response = await api.post('/ai/chatbot', { message });
    return response.data;
  },
};

