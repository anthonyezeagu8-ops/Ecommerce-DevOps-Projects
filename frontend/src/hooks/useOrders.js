import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { orderApi } from '../api/orderApi';
import { getErrorMessage } from '../api/apiClient';

export const useMyOrders = (params = {}) =>
  useQuery({
    queryKey: ['orders', 'mine', params],
    queryFn: () => orderApi.list(params).then((r) => r.data),
  });

export const useOrder = (id) =>
  useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.get(id).then((r) => r.data),
    enabled: Boolean(id),
  });

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: orderApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => orderApi.cancel(id, reason),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', res.data._id] });
      toast.success('Order cancelled.');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

// ---- Admin ----

export const useAdminOrders = (params = {}) =>
  useQuery({
    queryKey: ['admin', 'orders', params],
    queryFn: () => orderApi.adminList(params).then((r) => r.data),
  });

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }) => orderApi.adminUpdateStatus(id, { status, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Order status updated.');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useAssignShipping = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, shippingProvider, trackingNumber }) =>
      orderApi.adminAssignShipping(id, { shippingProvider, trackingNumber }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Shipping details saved.');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};
