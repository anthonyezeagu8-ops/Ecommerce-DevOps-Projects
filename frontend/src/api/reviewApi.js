import { apiClient } from './apiClient';

export const reviewApi = {
  listForProduct: (productId) => apiClient.get(`/products/${productId}/reviews`).then((r) => r.data),
  create: (productId, payload) => apiClient.post(`/products/${productId}/reviews`, payload).then((r) => r.data),
  update: (reviewId, payload) => apiClient.put(`/reviews/${reviewId}`, payload).then((r) => r.data),
  remove: (reviewId) => apiClient.delete(`/reviews/${reviewId}`).then((r) => r.data),
};
