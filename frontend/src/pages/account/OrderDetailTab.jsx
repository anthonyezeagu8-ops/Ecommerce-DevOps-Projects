import { useParams } from 'react-router-dom';
import clsx from 'clsx';
import { useOrder, useCancelOrder } from '../../hooks/useOrders';
import { formatNaira, formatDate } from '../../utils/format';
import PageLoader from '../../components/PageLoader';
import ErrorNotice from '../../components/ErrorNotice';

const CANCELLABLE_STATUSES = ['pending', 'processing'];

export default function OrderDetailTab() {
  const { id } = useParams();
  const { data: order, isLoading, isError } = useOrder(id);
  const cancelOrder = useCancelOrder();

  if (isLoading) return <PageLoader />;
  if (isError || !order) return <ErrorNotice message="Order not found." />;

  const canCancel = CANCELLABLE_STATUSES.includes(order.status);

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-sm text-ink-500">{order.orderNumber}</p>
            <p className="text-xs text-ink-500">Placed {formatDate(order.createdAt)}</p>
          </div>
          <span className="rounded-full bg-market-100 px-3 py-1 text-xs font-semibold capitalize text-market-700">
            {order.status}
          </span>
        </div>

        <div className="divide-y divide-paper-200">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-3">
                {item.image && <img src={item.image} alt={item.name} className="h-14 w-14 rounded-md object-cover" />}
                <div>
                  <p className="text-sm font-medium text-ink-900">{item.name}</p>
                  {item.variantLabel && <p className="text-xs text-ink-500">{item.variantLabel}</p>}
                  <p className="text-xs text-ink-500">Qty {item.quantity}</p>
                </div>
              </div>
              <span className="text-sm text-ink-900">{formatNaira(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1 border-t border-paper-200 pt-4 text-sm">
          <div className="flex justify-between"><span className="text-ink-500">Subtotal</span><span>{formatNaira(order.subtotal)}</span></div>
          {order.discount > 0 && (
            <div className="flex justify-between text-market-700"><span>Discount</span><span>-{formatNaira(order.discount)}</span></div>
          )}
          <div className="flex justify-between"><span className="text-ink-500">Shipping</span><span>{formatNaira(order.shippingFee)}</span></div>
          <div className="flex justify-between border-t border-paper-200 pt-2 font-semibold text-ink-900">
            <span>Total</span><span>{formatNaira(order.total)}</span>
          </div>
        </div>

        {canCancel && (
          <button
            onClick={() => cancelOrder.mutate({ id: order._id, reason: 'Cancelled by customer' })}
            disabled={cancelOrder.isPending}
            className="btn btn-danger mt-4"
          >
            Cancel order
          </button>
        )}
      </div>

      <div className="card p-5">
        <h3 className="mb-3 font-display text-base text-ink-900">Shipping address</h3>
        <p className="text-sm text-ink-700">
          {order.shippingAddress.fullName}<br />
          {order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}<br />
          {order.shippingAddress.city}, {order.shippingAddress.state}<br />
          {order.shippingAddress.country} · {order.shippingAddress.phone}
        </p>

        {order.trackingNumber && (
          <p className="mt-3 text-sm text-ink-700">
            Tracking: <span className="font-mono">{order.trackingNumber}</span>
            {order.shippingProvider && ` via ${order.shippingProvider}`}
          </p>
        )}
      </div>

      {order.statusHistory?.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-3 font-display text-base text-ink-900">Status history</h3>
          <ul className="space-y-2 text-sm">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx} className={clsx('flex justify-between', idx === order.statusHistory.length - 1 && 'font-medium text-ink-900')}>
                <span className="capitalize">{entry.status}</span>
                <span className="text-ink-500">{formatDate(entry.changedAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
