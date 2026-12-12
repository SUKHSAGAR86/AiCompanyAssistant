import api from './api';

export const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    if (response.data.token) {
      localStorage.setItem('company_assistant_token', response.data.token);
      localStorage.setItem('company_assistant_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Continue cleanup even if server is offline
    } finally {
      localStorage.removeItem('company_assistant_token');
      localStorage.removeItem('company_assistant_user');
    }
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  getStoredUser: () => {
    try {
      const user = localStorage.getItem('company_assistant_user');
      return user ? JSON.parse(user) : null;
    } catch (e) {
      return null;
    }
  },

  getToken: () => {
    return localStorage.getItem('company_assistant_token');
  }
};
