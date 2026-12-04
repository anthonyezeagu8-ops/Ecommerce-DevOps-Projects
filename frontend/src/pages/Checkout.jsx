import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import { useCart } from '../hooks/useCart';
import { useCreateOrder } from '../hooks/useOrders';
import { useAddresses } from '../hooks/useAddresses';
import { paymentApi } from '../api/paymentApi';
import { getErrorMessage } from '../api/apiClient';
import { addressSchema } from '../validators/checkoutSchemas';
import { formatNaira } from '../utils/format';
import FormField from '../components/FormField';
import PageLoader from '../components/PageLoader';

const SHIPPING_METHODS = [
  { code: 'standard', label: 'Standard delivery', eta: '3–5 days' },
  { code: 'express', label: 'Express delivery', eta: '1–2 days' },
  { code: 'pickup', label: 'Store pickup', eta: 'Same day' },
];

export default function Checkout() {
  const navigate = useNavigate();
  const { data: cart, isLoading: cartLoading } = useCart();
  const { data: savedAddresses } = useAddresses();
  const createOrder = useCreateOrder();
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [useNewAddress, setUseNewAddress] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: 'Nigeria' },
  });

  if (cartLoading) return <PageLoader />;

  const subtotal = cart?.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0;

  const onSubmit = async (formData) => {
    let shippingAddress = formData;

    if (!useNewAddress && selectedAddressId) {
      const saved = savedAddresses?.find((a) => a._id === selectedAddressId);
      if (saved) shippingAddress = saved;
    }

    setIsSubmitting(true);
    try {
      const orderRes = await createOrder.mutateAsync({ shippingAddress, shippingMethod });
      const order = orderRes.data;

      const paymentRes = await paymentApi.initialize(order._id);
      window.location.href = paymentRes.data.authorizationUrl;
    } catch (err) {
      toast.error(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  if (!cart?.items?.length) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Helmet>
        <title>Checkout — Marketside</title>
      </Helmet>
      <h1 className="mb-8 font-display text-3xl text-ink-900">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-5">
            <h2 className="mb-4 font-display text-lg text-ink-900">Shipping address</h2>

            {savedAddresses?.length > 0 && (
              <div className="mb-4 space-y-2">
                {savedAddresses.map((addr) => (
                  <label key={addr._id} className="flex cursor-pointer items-start gap-2 rounded-md border border-paper-200 p-3 text-sm">
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={!useNewAddress && selectedAddressId === addr._id}
                      onChange={() => {
                        setUseNewAddress(false);
                        setSelectedAddressId(addr._id);
                      }}
                    />
                    <span>
                      <strong>{addr.fullName}</strong> — {addr.line1}, {addr.city}, {addr.state}
                    </span>
                  </label>
                ))}
                <label className="flex items-center gap-2 text-sm">
                  <input type="radio" name="savedAddress" checked={useNewAddress} onChange={() => setUseNewAddress(true)} />
                  Use a new address
                </label>
              </div>
            )}

            {useNewAddress && (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Full name" error={errors.fullName}>
                  <input {...register('fullName')} className="field-input" />
                </FormField>
                <FormField label="Phone number" error={errors.phone}>
                  <input {...register('phone')} className="field-input" />
                </FormField>
                <FormField label="Address line 1" error={errors.line1}>
                  <input {...register('line1')} className="field-input" />
                </FormField>
                <FormField label="Address line 2 (optional)" error={errors.line2}>
                  <input {...register('line2')} className="field-input" />
                </FormField>
                <FormField label="City" error={errors.city}>
                  <input {...register('city')} className="field-input" />
                </FormField>
                <FormField label="State" error={errors.state}>
                  <input {...register('state')} className="field-input" />
                </FormField>
                <FormField label="Postal code (optional)" error={errors.postalCode}>
                  <input {...register('postalCode')} className="field-input" />
                </FormField>
                <FormField label="Country" error={errors.country}>
                  <input {...register('country')} className="field-input" />
                </FormField>
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="mb-4 font-display text-lg text-ink-900">Shipping method</h2>
            <div className="space-y-2">
              {SHIPPING_METHODS.map((method) => (
                <label
                  key={method.code}
                  className="flex cursor-pointer items-center justify-between rounded-md border border-paper-200 p-3 text-sm"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === method.code}
                      onChange={() => setShippingMethod(method.code)}
                    />
                    {method.label}
                  </span>
                  <span className="text-ink-500">{method.eta}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="card h-fit p-5">
          <h2 className="mb-4 font-display text-lg text-ink-900">Order summary</h2>
          <ul className="mb-4 space-y-2 text-sm">
            {cart.items.map((item) => (
              <li key={item._id} className="flex justify-between">
                <span className="text-ink-700">
                  {item.product?.name} × {item.quantity}
                </span>
                <span className="text-ink-900">{formatNaira(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-paper-200 pt-3 font-semibold text-ink-900">
            <span>Subtotal</span>
            <span>{formatNaira(subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-ink-500">Shipping fee is calculated on the next step.</p>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary mt-5 w-full">
            {isSubmitting ? 'Redirecting to payment…' : 'Place order & pay'}
          </button>
        </div>
      </form>
    </div>
  );
}
