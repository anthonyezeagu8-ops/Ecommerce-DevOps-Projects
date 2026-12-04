import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { wishlistApi } from '../api/wishlistApi';
import { getErrorMessage } from '../api/apiClient';
import { useIsAuthenticated } from './useAuth';

export const useWishlist = () => {
  const isAuthenticated = useIsAuthenticated();
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: () => wishlistApi.get().then((r) => r.data),
    enabled: isAuthenticated,
  });
};

export const useAddToWishlist = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: wishlistApi.add,
    onSuccess: (res) => {
      queryClient.setQueryData(['wishlist'], res.data);
      toast.success('Added to wishlist.');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useRemoveFromWishlist = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: wishlistApi.remove,
    onSuccess: (res) => {
      queryClient.setQueryData(['wishlist'], res.data);
      toast.success('Removed from wishlist.');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};
