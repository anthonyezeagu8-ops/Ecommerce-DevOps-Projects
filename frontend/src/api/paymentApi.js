import { apiClient } from './apiClient';

export const paymentApi = {
  initialize: (orderId) => apiClient.post('/payments/initialize', { orderId }).then((r) => r.data),
  verify: (reference) => apiClient.get('/payments/verify', { params: { reference } }).then((r) => r.data),
  history: () => apiClient.get('/payments/history').then((r) => r.data),
};
