import { apiClient } from './apiClient';

export const adminApi = {
  dashboardStats: () => apiClient.get('/admin/dashboard/stats').then((r) => r.data),
  users: (params) => apiClient.get('/admin/users', { params }).then((r) => r.data),
  updateUserRole: (id, role) => apiClient.put(`/admin/users/${id}/role`, { role }).then((r) => r.data),
  analytics: (period) => apiClient.get('/admin/analytics', { params: { period } }).then((r) => r.data),
  payments: () => apiClient.get('/admin/payments').then((r) => r.data),
};
