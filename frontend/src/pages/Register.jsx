import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../validators/authSchemas';
import { useRegister } from '../hooks/useAuth';
import FormField from '../components/FormField';

export default function Register() {
  const registerUser = useRegister();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = ({ confirmPassword: _confirmPassword, ...data }) => {
    registerUser.mutate(data, { onSuccess: () => navigate('/', { replace: true }) });
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <Helmet>
        <title>Create account — Marketside</title>
      </Helmet>
      <h1 className="mb-1 font-display text-2xl text-ink-900">Create your account</h1>
      <p className="mb-6 text-sm text-ink-500">Join Marketside to track orders and save favorites.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="First name" error={errors.firstName}>
            <input {...register('firstName')} className="field-input" />
          </FormField>
          <FormField label="Last name" error={errors.lastName}>
            <input {...register('lastName')} className="field-input" />
          </FormField>
        </div>
        <FormField label="Email address" error={errors.email}>
          <input type="email" autoComplete="email" {...register('email')} className="field-input" />
        </FormField>
        <FormField label="Phone number (optional)" error={errors.phone}>
          <input {...register('phone')} className="field-input" />
        </FormField>
        <FormField label="Password" error={errors.password}>
          <input type="password" autoComplete="new-password" {...register('password')} className="field-input" />
        </FormField>
        <FormField label="Confirm password" error={errors.confirmPassword}>
          <input type="password" autoComplete="new-password" {...register('confirmPassword')} className="field-input" />
        </FormField>

        <button type="submit" disabled={registerUser.isPending} className="btn btn-primary w-full">
          {registerUser.isPending ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-market-700 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
