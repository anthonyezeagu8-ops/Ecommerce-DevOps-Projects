import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import clsx from 'clsx';
import { useAdminOrders, useUpdateOrderStatus, useAssignShipping } from '../../hooks/useOrders';
import { formatNaira, formatDate } from '../../utils/format';
import PageLoader from '../../components/PageLoader';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

function ShippingForm({ order }) {
  const assignShipping = useAssignShipping();
  const [provider, setProvider] = useState(order.shippingProvider || '');
  const [tracking, setTracking] = useState(order.trackingNumber || '');

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        value={provider}
        onChange={(e) => setProvider(e.target.value)}
        placeholder="Courier"
        className="field-input !w-32 text-xs"
      />
      <input
        value={tracking}
        onChange={(e) => setTracking(e.target.value)}
        placeholder="Tracking #"
        className="field-input !w-32 text-xs"
      />
      <button
        onClick={() => assignShipping.mutate({ id: order._id, shippingProvider: provider, trackingNumber: tracking })}
        className="btn btn-secondary !px-2 !py-1 text-xs"
      >
        Save
      </button>
    </div>
  );
}

export default function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState('');
  const { data, isLoading } = useAdminOrders(statusFilter ? { status: statusFilter } : {});
  const updateStatus = useUpdateOrderStatus();

  return (
    <div>
      <Helmet><title>Orders — Marketside admin</title></Helmet>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink-900">Orders</h1>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="field-input !w-auto text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="space-y-3">
          {data?.orders?.map((order) => (
            <div key={order._id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-medium text-ink-900">{order.orderNumber}</p>
                  <p className="text-xs text-ink-500">
                    {order.user?.firstName} {order.user?.lastName} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <span className="price-tag text-sm">{formatNaira(order.total)}</span>
                <span
                  className={clsx(
                    'rounded-full px-2 py-0.5 text-xs font-medium',
                    order.paymentStatus === 'paid' ? 'bg-market-100 text-market-700' : 'bg-clay-100 text-clay-600'
                  )}
                >
                  {order.paymentStatus}
                </span>
                <select
                  value={order.status}
                  onChange={(e) => updateStatus.mutate({ id: order._id, status: e.target.value })}
                  className="field-input !w-auto text-xs capitalize"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="mt-3 border-t border-paper-200 pt-3">
                <ShippingForm order={order} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
