import { Helmet } from 'react-helmet-async';
import { useAdminUsers } from '../../hooks/useAdmin';
import { adminApi } from '../../api/adminApi';
import { useQueryClient } from '@tanstack/react-query';
import { formatDate } from '../../utils/format';
import PageLoader from '../../components/PageLoader';
import { toast } from 'react-toastify';

const ROLES = ['customer', 'seller', 'admin'];

export default function AdminUsers() {
  const { data: users, isLoading } = useAdminUsers();
  const queryClient = useQueryClient();

  const handleRoleChange = async (id, role) => {
    try {
      await adminApi.updateUserRole(id, role);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User role updated.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update role.');
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div>
      <Helmet><title>Users — Marketside admin</title></Helmet>
      <h1 className="mb-6 font-display text-2xl text-ink-900">Users</h1>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-paper-200 bg-paper-100 text-left">
              <th className="p-3 font-medium text-ink-500">Name</th>
              <th className="p-3 font-medium text-ink-500">Email</th>
              <th className="p-3 font-medium text-ink-500">Joined</th>
              <th className="p-3 font-medium text-ink-500">Role</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((user) => (
              <tr key={user._id} className="border-b border-paper-100">
                <td className="p-3 text-ink-900">{user.firstName} {user.lastName}</td>
                <td className="p-3 text-ink-700">{user.email}</td>
                <td className="p-3 text-ink-700">{formatDate(user.createdAt)}</td>
                <td className="p-3">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user._id, e.target.value)}
                    className="field-input !w-auto text-xs capitalize"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
