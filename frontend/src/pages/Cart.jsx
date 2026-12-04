import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, Tag, ShoppingBag } from 'lucide-react';
import { useCart, useUpdateCartItem, useRemoveCartItem, useApplyCoupon, useRemoveCoupon } from '../hooks/useCart';
import { formatNaira } from '../utils/format';
import PageLoader from '../components/PageLoader';
import EmptyState from '../components/EmptyState';

export default function Cart() {
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const applyCoupon = useApplyCoupon();
  const removeCoupon = useRemoveCoupon();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');

  if (isLoading) return <PageLoader />;

  if (!cart?.items?.length) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          message="Browse the shop and add something you'll actually use."
          action={
            <Link to="/products" className="btn btn-primary">
              Start shopping
            </Link>
          }
        />
      </div>
    );
  }

  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = cart.coupon?.discountValue
    ? cart.coupon.discountType === 'percentage'
      ? Math.round((subtotal * cart.coupon.discountValue) / 100)
      : Math.min(cart.coupon.discountValue, subtotal)
    : 0;
  const total = subtotal - discount;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponCode.trim()) applyCoupon.mutate(couponCode.trim());
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Helmet>
        <title>Your cart — Marketside</title>
      </Helmet>
      <h1 className="mb-8 font-display text-3xl text-ink-900">Your cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {cart.items.map((item) => (
            <div key={item._id} className="card flex gap-4 p-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-paper-100">
                {item.product?.images?.[0] && (
                  <img src={item.product.images[0].url} alt={item.product.name} className="h-full w-full object-cover" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link to={`/products/${item.product?._id}`} className="font-medium text-ink-900 hover:text-market-700">
                      {item.product?.name}
                    </Link>
                    <p className="mt-0.5 text-sm text-ink-500">{formatNaira(item.price)} each</p>
                  </div>
                  <button
                    onClick={() => removeItem.mutate(item._id)}
                    aria-label="Remove item"
                    className="text-ink-300 hover:text-clay-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center rounded-md border border-paper-200">
                    <button
                      onClick={() => updateItem.mutate({ itemId: item._id, quantity: Math.max(1, item.quantity - 1) })}
                      className="p-1.5 text-ink-700 hover:bg-paper-100"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateItem.mutate({ itemId: item._id, quantity: item.quantity + 1 })}
                      className="p-1.5 text-ink-700 hover:bg-paper-100"
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <span className="price-tag text-sm">{formatNaira(item.price * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card h-fit p-5">
          <h2 className="mb-4 font-display text-lg text-ink-900">Order summary</h2>

          <form onSubmit={handleApplyCoupon} className="mb-4 flex gap-2">
            <div className="relative flex-1">
              <Tag size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon code"
                className="field-input pl-8 text-sm"
              />
            </div>
            <button type="submit" className="btn btn-secondary text-sm" disabled={applyCoupon.isPending}>
              Apply
            </button>
          </form>

          {cart.coupon?.code && (
            <div className="mb-4 flex items-center justify-between rounded-md bg-market-100 px-3 py-2 text-sm text-market-700">
              <span>Code "{cart.coupon.code}" applied</span>
              <button onClick={() => removeCoupon.mutate()} className="underline">
                Remove
              </button>
            </div>
          )}

          <div className="space-y-2 border-t border-paper-200 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-500">Subtotal</span>
              <span className="text-ink-900">{formatNaira(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-market-700">
                <span>Discount</span>
                <span>-{formatNaira(discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-paper-200 pt-2 font-semibold text-ink-900">
              <span>Total</span>
              <span>{formatNaira(total)}</span>
            </div>
            <p className="text-xs text-ink-500">Shipping calculated at checkout.</p>
          </div>

          <button onClick={() => navigate('/checkout')} className="btn btn-primary mt-5 w-full">
            Proceed to checkout
          </button>
        </div>
      </div>
    </div>
  );
}
