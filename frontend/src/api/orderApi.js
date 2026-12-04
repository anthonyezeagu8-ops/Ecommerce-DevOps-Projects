import { apiClient } from './apiClient';

export const orderApi = {
  create: (payload) => apiClient.post('/orders', payload).then((r) => r.data),
  list: (params) => apiClient.get('/orders', { params }).then((r) => r.data),
  get: (id) => apiClient.get(`/orders/${id}`).then((r) => r.data),
  cancel: (id, reason) => apiClient.put(`/orders/${id}/cancel`, { reason }).then((r) => r.data),
  track: (orderNumber) => apiClient.get(`/orders/track/${orderNumber}`).then((r) => r.data),

  // Admin
  adminList: (params) => apiClient.get('/admin/orders', { params }).then((r) => r.data),
  adminUpdateStatus: (id, payload) => apiClient.put(`/admin/orders/${id}/status`, payload).then((r) => r.data),
  adminAssignShipping: (id, payload) =>
    apiClient.put(`/admin/orders/${id}/assign-shipping`, payload).then((r) => r.data),
};
