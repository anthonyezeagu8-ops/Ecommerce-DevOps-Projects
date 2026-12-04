import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, Heart, User, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleMobileMenu, closeMobileMenu } from '../features/ui/uiSlice';
import { useCurrentUser, useIsAuthenticated, useLogout } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

const navLinks = [
  { to: '/products', label: 'Shop' },
  { to: '/products?featured=true', label: 'Featured' },
  { to: '/about', label: 'About' },
];

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isMobileMenuOpen = useSelector((s) => s.ui.isMobileMenuOpen);
  const isAuthenticated = useIsAuthenticated();
  const user = useCurrentUser();
  const logout = useLogout();
  const { data: cart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const itemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-paper-200 bg-paper-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          className="lg:hidden"
          aria-label="Toggle menu"
          onClick={() => dispatch(toggleMobileMenu())}
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-ink-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-market-600 text-paper-50">M</span>
          Marketside
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? 'text-market-700' : 'text-ink-700 hover:text-market-700'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={handleSearch} className="ml-auto hidden max-w-sm flex-1 items-center gap-2 md:flex">
          <div className="relative w-full">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="search"
              placeholder="Search products…"
              className="field-input pl-9 text-sm"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link to="/wishlist" className="hidden rounded-md p-2 text-ink-700 hover:bg-paper-100 sm:block" aria-label="Wishlist">
            <Heart size={20} />
          </Link>

          <Link to="/cart" className="relative rounded-md p-2 text-ink-700 hover:bg-paper-100" aria-label="Cart">
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-ink-900">
                {itemCount}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((open) => !open)}
              className="rounded-md p-2 text-ink-700 hover:bg-paper-100"
              aria-label="Account"
            >
              <User size={20} />
            </button>

            {accountMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-52 rounded-md border border-paper-200 bg-white py-1 shadow-lg"
                onMouseLeave={() => setAccountMenuOpen(false)}
              >
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-paper-200 px-3 py-2 text-xs text-ink-500">
                      Signed in as <span className="font-medium text-ink-900">{user?.firstName}</span>
                    </div>
                    <Link to="/account" className="block px-3 py-2 text-sm hover:bg-paper-100" onClick={() => setAccountMenuOpen(false)}>
                      My profile
                    </Link>
                    <Link to="/account/orders" className="block px-3 py-2 text-sm hover:bg-paper-100" onClick={() => setAccountMenuOpen(false)}>
                      My orders
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-paper-100" onClick={() => setAccountMenuOpen(false)}>
                        <LayoutDashboard size={14} /> Admin dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        logout.mutate();
                        setAccountMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-clay-600 hover:bg-clay-100"
                    >
                      <LogOut size={14} /> Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block px-3 py-2 text-sm hover:bg-paper-100" onClick={() => setAccountMenuOpen(false)}>
                      Log in
                    </Link>
                    <Link to="/register" className="block px-3 py-2 text-sm hover:bg-paper-100" onClick={() => setAccountMenuOpen(false)}>
                      Create account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav className="border-t border-paper-200 px-4 py-3 lg:hidden">
          <form onSubmit={handleSearch} className="relative mb-3">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="search"
              placeholder="Search products…"
              className="field-input pl-9 text-sm"
            />
          </form>
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => dispatch(closeMobileMenu())}
                className="rounded-md px-2 py-2 text-sm font-medium text-ink-700 hover:bg-paper-100"
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/wishlist" onClick={() => dispatch(closeMobileMenu())} className="rounded-md px-2 py-2 text-sm font-medium text-ink-700 hover:bg-paper-100">
              Wishlist
            </NavLink>
          </div>
        </nav>
      )}
    </header>
  );
}
