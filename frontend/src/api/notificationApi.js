import { apiClient } from './apiClient';

export const notificationApi = {
  list: () => apiClient.get('/notifications').then((r) => r.data),
  markRead: (notificationIds) => apiClient.post('/notifications/mark-read', { notificationIds }).then((r) => r.data),
};
