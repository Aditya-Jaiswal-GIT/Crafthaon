import api from './api';

export const authService = {
  async login(credentials: any) {
    const res = await api.post('/auth/login', credentials);
    if (res.data.success) {
      localStorage.setItem('access_token', res.data.data.accessToken);
      localStorage.setItem('refresh_token', res.data.data.refreshToken);
      try {
        const me = await this.getMe();
        localStorage.setItem('user', JSON.stringify(me.data));
      } catch {
        localStorage.setItem('user', JSON.stringify(res.data.data.user));
      }
    }
    return res.data;
  },

  async register(data: any) {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  async logout() {
    const refreshToken = localStorage.getItem('refresh_token');
    try {
      await api.post('/auth/logout', { refreshToken });
    } finally {
      localStorage.clear();
      window.location.href = '/login';
    }
  },

  async refreshToken() {
    const refreshToken = localStorage.getItem('refresh_token');
    const res = await api.post('/auth/refresh', { refreshToken });
    if (res.data.success) {
      localStorage.setItem('access_token', res.data.data.accessToken);
    }
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
};
