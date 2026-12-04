import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../api/categoryApi';

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.list().then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

export const useCategory = (id) =>
  useQuery({
    queryKey: ['category', id],
    queryFn: () => categoryApi.get(id).then((r) => r.data),
    enabled: Boolean(id),
  });
