import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi';

export const useDashboardStats = () =>
  useQuery({ queryKey: ['admin', 'dashboard'], queryFn: () => adminApi.dashboardStats().then((r) => r.data) });

export const useAdminUsers = (params = {}) =>
  useQuery({ queryKey: ['admin', 'users', params], queryFn: () => adminApi.users(params).then((r) => r.data) });

export const useAdminAnalytics = (period = 'monthly') =>
  useQuery({
    queryKey: ['admin', 'analytics', period],
    queryFn: () => adminApi.analytics(period).then((r) => r.data),
  });

export const useAdminPayments = () =>
  useQuery({ queryKey: ['admin', 'payments'], queryFn: () => adminApi.payments().then((r) => r.data) });
