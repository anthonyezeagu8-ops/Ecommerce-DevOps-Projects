import { apiClient } from './apiClient';

export const shippingApi = {
  methods: () => apiClient.get('/shipping/methods').then((r) => r.data),
  calculate: (params) => apiClient.get('/shipping/calculate', { params }).then((r) => r.data),
};
