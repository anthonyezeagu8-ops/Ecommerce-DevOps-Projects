import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../validators/authSchemas';
import { useLogin } from '../hooks/useAuth';
import FormField from '../components/FormField';

export default function Login() {
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = (data) => {
    login.mutate(data, {
      onSuccess: () => navigate(location.state?.from?.pathname || '/', { replace: true }),
    });
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <Helmet>
        <title>Log in — Marketside</title>
      </Helmet>
      <h1 className="mb-1 font-display text-2xl text-ink-900">Welcome back</h1>
      <p className="mb-6 text-sm text-ink-500">Log in to continue to your account.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="Email address" error={errors.email}>
          <input type="email" autoComplete="email" {...register('email')} className="field-input" />
        </FormField>
        <FormField label="Password" error={errors.password}>
          <input type="password" autoComplete="current-password" {...register('password')} className="field-input" />
        </FormField>

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs text-market-700 hover:underline">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={login.isPending} className="btn btn-primary w-full">
          {login.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        New to Marketside?{' '}
        <Link to="/register" className="font-medium text-market-700 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
