import { apiClient } from './apiClient';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  forgotPassword: (payload) => apiClient.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload).then((r) => r.data),
  verifyEmail: (token) => apiClient.get(`/auth/verify/${token}`).then((r) => r.data),
  resendVerification: () => apiClient.post('/auth/resend-verification').then((r) => r.data),
  getProfile: () => apiClient.get('/auth/profile').then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/auth/profile', payload).then((r) => r.data),
  deleteProfile: () => apiClient.delete('/auth/profile').then((r) => r.data),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload).then((r) => r.data),
};
