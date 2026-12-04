import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { addressSchema } from '../../validators/checkoutSchemas';
import { useAddresses, useAddAddress, useRemoveAddress } from '../../hooks/useAddresses';
import FormField from '../../components/FormField';
import PageLoader from '../../components/PageLoader';
import EmptyState from '../../components/EmptyState';
import { MapPin } from 'lucide-react';

export default function AddressesTab() {
  const { data: addresses, isLoading } = useAddresses();
  const addAddress = useAddAddress();
  const removeAddress = useRemoveAddress();
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(addressSchema), defaultValues: { country: 'Nigeria' } });

  const onSubmit = (data) => {
    addAddress.mutate(data, {
      onSuccess: () => {
        reset({ country: 'Nigeria' });
        setShowForm(false);
      },
    });
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-4">
      {addresses?.length > 0 ? (
        addresses.map((addr) => (
          <div key={addr._id} className="card flex items-start justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-medium text-ink-900">{addr.fullName} {addr.isDefault && <span className="ml-2 text-xs text-market-700">Default</span>}</p>
              <p className="text-sm text-ink-500">{addr.line1}, {addr.city}, {addr.state}, {addr.country}</p>
              <p className="text-sm text-ink-500">{addr.phone}</p>
            </div>
            <button onClick={() => removeAddress.mutate(addr._id)} className="text-ink-300 hover:text-clay-600" aria-label="Remove address">
              <Trash2 size={16} />
            </button>
          </div>
        ))
      ) : (
        !showForm && <EmptyState icon={MapPin} title="No saved addresses" message="Add an address to speed up checkout next time." />
      )}

      {showForm ? (
        <form onSubmit={handleSubmit(onSubmit)} className="card grid gap-4 p-5 sm:grid-cols-2">
          <FormField label="Full name" error={errors.fullName}>
            <input {...register('fullName')} className="field-input" />
          </FormField>
          <FormField label="Phone number" error={errors.phone}>
            <input {...register('phone')} className="field-input" />
          </FormField>
          <FormField label="Address line 1" error={errors.line1}>
            <input {...register('line1')} className="field-input" />
          </FormField>
          <FormField label="Address line 2" error={errors.line2}>
            <input {...register('line2')} className="field-input" />
          </FormField>
          <FormField label="City" error={errors.city}>
            <input {...register('city')} className="field-input" />
          </FormField>
          <FormField label="State" error={errors.state}>
            <input {...register('state')} className="field-input" />
          </FormField>
          <FormField label="Country" error={errors.country}>
            <input {...register('country')} className="field-input" />
          </FormField>
          <label className="flex items-center gap-2 self-end text-sm">
            <input type="checkbox" {...register('isDefault')} /> Set as default
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={addAddress.isPending} className="btn btn-primary">Save address</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setShowForm(true)} className="btn btn-secondary">
          <Plus size={15} /> Add new address
        </button>
      )}
    </div>
  );
}
