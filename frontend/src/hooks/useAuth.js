import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { authApi } from '../api/authApi';
import { setCredentials, logout as logoutAction, selectCurrentUser, selectIsAuthenticated } from '../features/auth/authSlice';
import { getErrorMessage } from '../api/apiClient';

export const useCurrentUser = () => useSelector(selectCurrentUser);
export const useIsAuthenticated = () => useSelector(selectIsAuthenticated);

export const useLogin = () => {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (res) => {
      dispatch(setCredentials(res.data));
      toast.success(res.message || 'Welcome back!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useRegister = () => {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (res) => {
      dispatch(setCredentials(res.data));
      toast.success(res.message || 'Account created!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useLogout = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      dispatch(logoutAction());
      queryClient.clear();
    },
  });
};

export const useProfile = () => {
  const isAuthenticated = useIsAuthenticated();
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => authApi.getProfile().then((r) => r.data),
    enabled: isAuthenticated,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success(res.message || 'Profile updated.');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useChangePassword = () =>
  useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: (res) => toast.success(res.message || 'Password changed.'),
    onError: (err) => toast.error(getErrorMessage(err)),
  });

export const useForgotPassword = () =>
  useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (res) => toast.success(res.message),
    onError: (err) => toast.error(getErrorMessage(err)),
  });

export const useResetPassword = () =>
  useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: (res) => toast.success(res.message || 'Password reset. Please log in.'),
    onError: (err) => toast.error(getErrorMessage(err)),
  });
