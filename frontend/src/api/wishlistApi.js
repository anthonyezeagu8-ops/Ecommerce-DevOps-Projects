import { apiClient } from './apiClient';

export const wishlistApi = {
  get: () => apiClient.get('/wishlist').then((r) => r.data),
  add: (productId) => apiClient.post('/wishlist/items', { productId }).then((r) => r.data),
  remove: (productId) => apiClient.delete(`/wishlist/items/${productId}`).then((r) => r.data),
};
