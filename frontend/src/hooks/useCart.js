import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { cartApi } from '../api/cartApi';
import { getErrorMessage } from '../api/apiClient';
import { useIsAuthenticated } from './useAuth';

export const useCart = () => {
  const isAuthenticated = useIsAuthenticated();
  return useQuery({
    queryKey: ['cart'],
    queryFn: () => cartApi.get().then((r) => r.data),
    enabled: isAuthenticated,
  });
};

const useCartMutation = (fn, successMessage) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (res) => {
      queryClient.setQueryData(['cart'], res.data);
      if (successMessage) toast.success(successMessage);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useAddCartItem = () => useCartMutation(cartApi.addItem, 'Added to cart.');
export const useUpdateCartItem = () =>
  useCartMutation(({ itemId, quantity }) => cartApi.updateItem(itemId, { quantity }));
export const useRemoveCartItem = () => useCartMutation((itemId) => cartApi.removeItem(itemId), 'Removed from cart.');
export const useClearCart = () => useCartMutation(cartApi.clear, 'Cart cleared.');
export const useApplyCoupon = () => useCartMutation(cartApi.applyCoupon, 'Coupon applied.');
export const useRemoveCoupon = () => useCartMutation(cartApi.removeCoupon, 'Coupon removed.');
