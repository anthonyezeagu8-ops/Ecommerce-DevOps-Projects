import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileSchema } from '../../validators/authSchemas';
import { useProfile, useUpdateProfile } from '../../hooks/useAuth';
import FormField from '../../components/FormField';
import PageLoader from '../../components/PageLoader';

export default function ProfileTab() {
  const { data: user, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(profileSchema) });

  useEffect(() => {
    if (user) reset({ firstName: user.firstName, lastName: user.lastName, phone: user.phone || '' });
  }, [user, reset]);

  if (isLoading) return <PageLoader />;

  return (
    <div className="card max-w-lg p-5">
      <h2 className="mb-4 font-display text-lg text-ink-900">Profile details</h2>
      <form onSubmit={handleSubmit((data) => updateProfile.mutate(data))} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="First name" error={errors.firstName}>
            <input {...register('firstName')} className="field-input" />
          </FormField>
          <FormField label="Last name" error={errors.lastName}>
            <input {...register('lastName')} className="field-input" />
          </FormField>
        </div>
        <FormField label="Phone number">
          <input {...register('phone')} className="field-input" />
        </FormField>
        <FormField label="Email">
          <input value={user?.email || ''} disabled className="field-input bg-paper-100 text-ink-500" />
        </FormField>
        <button type="submit" disabled={updateProfile.isPending} className="btn btn-primary">
          Save changes
        </button>
      </form>
    </div>
  );
}
