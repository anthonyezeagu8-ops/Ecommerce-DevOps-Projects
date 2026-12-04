import { apiClient } from './apiClient';

export const categoryApi = {
  list: () => apiClient.get('/categories').then((r) => r.data),
  get: (id) => apiClient.get(`/categories/${id}`).then((r) => r.data),
  create: (formData) =>
    apiClient
      .post('/categories', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  update: (id, formData) =>
    apiClient
      .put(`/categories/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  remove: (id) => apiClient.delete(`/categories/${id}`).then((r) => r.data),
};
