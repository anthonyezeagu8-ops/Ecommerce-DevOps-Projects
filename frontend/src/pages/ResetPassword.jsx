import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useResetPassword } from '../hooks/useAuth';
import FormField from '../components/FormField';

const schema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const resetPassword = useResetPassword();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = ({ password }) => {
    resetPassword.mutate({ token, password }, { onSuccess: () => navigate('/login') });
  };

  if (!token) {
    return <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-ink-500">Invalid or missing reset link.</div>;
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <Helmet><title>Reset password — Marketside</title></Helmet>
      <h1 className="mb-6 font-display text-2xl text-ink-900">Set a new password</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="New password" error={errors.password}>
          <input type="password" {...register('password')} className="field-input" />
        </FormField>
        <FormField label="Confirm new password" error={errors.confirmPassword}>
          <input type="password" {...register('confirmPassword')} className="field-input" />
        </FormField>
        <button type="submit" disabled={resetPassword.isPending} className="btn btn-primary w-full">
          Reset password
        </button>
      </form>
    </div>
  );
}
