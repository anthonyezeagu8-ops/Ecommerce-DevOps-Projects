import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { changePasswordSchema } from '../../validators/authSchemas';
import { useChangePassword } from '../../hooks/useAuth';
import FormField from '../../components/FormField';

export default function SecurityTab() {
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = ({ confirmNewPassword: _confirmNewPassword, ...data }) => {
    changePassword.mutate(data, { onSuccess: () => reset() });
  };

  return (
    <div className="card max-w-lg p-5">
      <h2 className="mb-4 font-display text-lg text-ink-900">Change password</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="Current password" error={errors.currentPassword}>
          <input type="password" {...register('currentPassword')} className="field-input" />
        </FormField>
        <FormField label="New password" error={errors.newPassword}>
          <input type="password" {...register('newPassword')} className="field-input" />
        </FormField>
        <FormField label="Confirm new password" error={errors.confirmNewPassword}>
          <input type="password" {...register('confirmNewPassword')} className="field-input" />
        </FormField>
        <button type="submit" disabled={changePassword.isPending} className="btn btn-primary">
          Update password
        </button>
      </form>
    </div>
  );
}
