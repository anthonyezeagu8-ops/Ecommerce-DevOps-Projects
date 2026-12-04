import { Helmet } from 'react-helmet-async';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Package, Users, ShoppingCart, TrendingUp } from 'lucide-react';
import { useDashboardStats, useAdminAnalytics } from '../../hooks/useAdmin';
import { formatNaira } from '../../utils/format';
import PageLoader from '../../components/PageLoader';

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="card p-5">
      <div className="mb-2 flex items-center gap-2 text-ink-500">
        <Icon size={16} />
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="font-display text-2xl text-ink-900">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();
  const { data: analytics } = useAdminAnalytics('monthly');

  if (isLoading) return <PageLoader />;

  const chartData = (analytics?.analytics || []).map((d) => ({ period: d._id, sales: d.sales }));

  return (
    <div>
      <Helmet><title>Admin dashboard — Marketside</title></Helmet>
      <h1 className="mb-6 font-display text-2xl text-ink-900">Dashboard</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Total sales" value={formatNaira(stats?.totalSales)} />
        <StatCard icon={ShoppingCart} label="Total orders" value={stats?.totalOrders} />
        <StatCard icon={Package} label="Products" value={stats?.totalProducts} />
        <StatCard icon={Users} label="Customers" value={stats?.totalUsers} />
      </div>

      <div className="card mb-8 p-5">
        <h2 className="mb-4 font-display text-lg text-ink-900">Sales by month</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => formatNaira(value)} />
              <Bar dataKey="sales" fill="#0f6b4c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-4 font-display text-lg text-ink-900">Top products</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-paper-200 text-left text-ink-500">
              <th className="pb-2 font-medium">Product</th>
              <th className="pb-2 font-medium">Units sold</th>
            </tr>
          </thead>
          <tbody>
            {stats?.topProducts?.map((p) => (
              <tr key={p._id} className="border-b border-paper-100">
                <td className="py-2 text-ink-900">{p.name}</td>
                <td className="py-2 text-ink-700">{p.unitsSold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
