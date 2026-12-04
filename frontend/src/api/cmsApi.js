import { apiClient } from './apiClient';

export const cmsApi = {
  getPage: (slug) => apiClient.get(`/pages/${slug}`).then((r) => r.data),
  getBanners: () => apiClient.get('/banners').then((r) => r.data),
};
