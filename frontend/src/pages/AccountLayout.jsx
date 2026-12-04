import { Helmet } from 'react-helmet-async';
import { NavLink, Outlet } from 'react-router-dom';
import { User, Package, MapPin, KeyRound } from 'lucide-react';
import { useCurrentUser } from '../hooks/useAuth';

const tabs = [
  { to: '/account', label: 'Profile', icon: User, end: true },
  { to: '/account/orders', label: 'Orders', icon: Package },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/security', label: 'Security', icon: KeyRound },
];

export default function AccountLayout() {
  const user = useCurrentUser();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Helmet>
        <title>My account — Marketside</title>
      </Helmet>
      <h1 className="mb-1 font-display text-3xl text-ink-900">My account</h1>
      <p className="mb-8 text-sm text-ink-500">{user?.email}</p>

      <div className="grid gap-8 md:grid-cols-4">
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-market-100 text-market-700' : 'text-ink-700 hover:bg-paper-100'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="md:col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
