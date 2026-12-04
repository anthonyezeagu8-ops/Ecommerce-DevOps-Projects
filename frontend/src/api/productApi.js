import { apiClient } from './apiClient';

export const productApi = {
  list: (params) => apiClient.get('/products', { params }).then((r) => r.data),
  search: (q, params) => apiClient.get('/products/search', { params: { q, ...params } }).then((r) => r.data),
  byCategory: (categoryId, params) =>
    apiClient.get(`/products/category/${categoryId}`, { params }).then((r) => r.data),
  get: (id) => apiClient.get(`/products/${id}`).then((r) => r.data),
  create: (formData) =>
    apiClient
      .post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  update: (id, formData) =>
    apiClient
      .put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  remove: (id) => apiClient.delete(`/products/${id}`).then((r) => r.data),
};
