import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Package } from 'lucide-react';
import { useMyOrders } from '../../hooks/useOrders';
import { formatNaira, formatDate } from '../../utils/format';
import PageLoader from '../../components/PageLoader';
import EmptyState from '../../components/EmptyState';

const STATUS_STYLES = {
  pending: 'bg-paper-200 text-ink-700',
  processing: 'bg-gold-500/20 text-gold-600',
  shipped: 'bg-market-100 text-market-700',
  delivered: 'bg-market-600 text-paper-50',
  cancelled: 'bg-clay-100 text-clay-600',
  refunded: 'bg-clay-100 text-clay-600',
};

export default function OrdersTab() {
  const { data, isLoading } = useMyOrders();

  if (isLoading) return <PageLoader />;

  const orders = data?.orders || [];

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        message="Once you place an order, it'll show up here."
        action={
          <Link to="/products" className="btn btn-primary">
            Start shopping
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Link
          key={order._id}
          to={`/account/orders/${order._id}`}
          className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:shadow-md"
        >
          <div>
            <p className="font-mono text-sm font-medium text-ink-900">{order.orderNumber}</p>
            <p className="text-xs text-ink-500">{formatDate(order.createdAt)}</p>
          </div>
          <span className={clsx('rounded-full px-3 py-1 text-xs font-semibold capitalize', STATUS_STYLES[order.status])}>
            {order.status}
          </span>
          <span className="price-tag text-sm">{formatNaira(order.total)}</span>
        </Link>
      ))}
    </div>
  );
}
