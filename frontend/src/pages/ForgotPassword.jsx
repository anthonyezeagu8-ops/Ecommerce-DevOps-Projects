import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema } from '../validators/authSchemas';
import { useForgotPassword } from '../hooks/useAuth';
import FormField from '../components/FormField';

export default function ForgotPassword() {
  const forgotPassword = useForgotPassword();
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data) => forgotPassword.mutate(data, { onSuccess: () => reset() });

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <Helmet><title>Forgot password — Marketside</title></Helmet>
      <h1 className="mb-1 font-display text-2xl text-ink-900">Reset your password</h1>
      <p className="mb-6 text-sm text-ink-500">Enter your email and we'll send you a reset link.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="Email address" error={errors.email}>
          <input type="email" {...register('email')} className="field-input" />
        </FormField>
        <button type="submit" disabled={forgotPassword.isPending} className="btn btn-primary w-full">
          Send reset link
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        <Link to="/login" className="font-medium text-market-700 hover:underline">Back to log in</Link>
      </p>
    </div>
  );
}
