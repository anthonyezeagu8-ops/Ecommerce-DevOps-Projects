import { apiClient } from './apiClient';

export const userApi = {
  addresses: () => apiClient.get('/user/addresses').then((r) => r.data),
  addAddress: (payload) => apiClient.post('/user/addresses', payload).then((r) => r.data),
  updateAddress: (id, payload) => apiClient.put(`/user/addresses/${id}`, payload).then((r) => r.data),
  removeAddress: (id) => apiClient.delete(`/user/addresses/${id}`).then((r) => r.data),
};
