import api from './api';

export const assistantService = {
  chat: async (message, conversationId = null, history = []) => {
    const response = await api.post('/assistant/chat', {
      message,
      conversationId,
      history
    });
    return response.data;
  },

  getSpeech: async (text, voice = 'alloy') => {
    const response = await api.post('/assistant/speech', { text, voice });
    return response.data;
  },

  getConversations: async () => {
    const response = await api.get('/assistant/conversations');
    return response.data.conversations || [];
  },

  getConversationMessages: async (id) => {
    const response = await api.get(`/assistant/conversations/${id}`);
    return response.data.messages || [];
  },

  deleteConversation: async (id) => {
    const response = await api.delete(`/assistant/conversations/${id}`);
    return response.data;
  }
};
