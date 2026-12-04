import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { userApi } from '../api/userApi';
import { getErrorMessage } from '../api/apiClient';

export const useAddresses = () =>
  useQuery({
    queryKey: ['addresses'],
    queryFn: () => userApi.addresses().then((r) => r.data),
  });

const useAddressMutation = (fn, message) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (res) => {
      queryClient.setQueryData(['addresses'], res.data);
      toast.success(message);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useAddAddress = () => useAddressMutation(userApi.addAddress, 'Address added.');
export const useUpdateAddress = () =>
  useAddressMutation(({ id, ...payload }) => userApi.updateAddress(id, payload), 'Address updated.');
export const useRemoveAddress = () => useAddressMutation(userApi.removeAddress, 'Address removed.');
