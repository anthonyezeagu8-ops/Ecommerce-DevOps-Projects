import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, ShoppingCart, Users, ArrowLeft } from 'lucide-react';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/users', label: 'Users', icon: Users },
];

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-paper-50">
      <aside className="hidden w-60 shrink-0 border-r border-paper-200 bg-white p-4 md:block">
        <div className="mb-6 flex items-center gap-2 font-display text-lg font-semibold text-ink-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-market-600 text-paper-50 text-sm">
            M
          </span>
          Admin
        </div>

        <nav className="flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-market-100 text-market-700' : 'text-ink-700 hover:bg-paper-100'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <NavLink
          to="/"
          className="mt-8 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:bg-paper-100"
        >
          <ArrowLeft size={16} />
          Back to store
        </NavLink>
      </aside>

      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </div>
    </div>
  );
}
