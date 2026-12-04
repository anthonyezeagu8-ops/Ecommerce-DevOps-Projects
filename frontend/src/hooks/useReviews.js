import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { reviewApi } from '../api/reviewApi';
import { getErrorMessage } from '../api/apiClient';

export const useProductReviews = (productId) =>
  useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => reviewApi.listForProduct(productId).then((r) => r.data),
    enabled: Boolean(productId),
  });

export const useCreateReview = (productId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => reviewApi.create(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      toast.success('Review submitted. Thank you!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};
