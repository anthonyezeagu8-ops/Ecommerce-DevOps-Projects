import { useQuery } from '@tanstack/react-query';
import { productApi } from '../api/productApi';

export const useProducts = (params = {}) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => productApi.list(params).then((r) => r.data),
    placeholderData: (prev) => prev,
  });

export const useProduct = (id) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () => productApi.get(id).then((r) => r.data),
    enabled: Boolean(id),
  });

export const useProductsByCategory = (categoryId, params = {}) =>
  useQuery({
    queryKey: ['products', 'category', categoryId, params],
    queryFn: () => productApi.byCategory(categoryId, params).then((r) => r.data),
    enabled: Boolean(categoryId),
  });

export const useProductSearch = (q, params = {}) =>
  useQuery({
    queryKey: ['products', 'search', q, params],
    queryFn: () => productApi.search(q, params).then((r) => r.data),
    enabled: Boolean(q),
  });
