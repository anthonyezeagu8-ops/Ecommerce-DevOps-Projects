import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-paper-200 bg-paper-100">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold text-ink-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-market-600 text-paper-50 text-sm">M</span>
            Marketside
          </Link>
          <p className="mt-3 max-w-xs text-sm text-ink-500">
            Everyday goods, weighed and priced honestly. Shipped across Nigeria.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-500">Shop</h4>
          <ul className="space-y-2 text-sm text-ink-700">
            <li><Link to="/products" className="hover:text-market-700">All products</Link></li>
            <li><Link to="/products?featured=true" className="hover:text-market-700">Featured</Link></li>
            <li><Link to="/wishlist" className="hover:text-market-700">Wishlist</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-500">Account</h4>
          <ul className="space-y-2 text-sm text-ink-700">
            <li><Link to="/account/orders" className="hover:text-market-700">Track an order</Link></li>
            <li><Link to="/account" className="hover:text-market-700">My profile</Link></li>
            <li><Link to="/login" className="hover:text-market-700">Log in</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-500">Company</h4>
          <ul className="space-y-2 text-sm text-ink-700">
            <li><Link to="/pages/about" className="hover:text-market-700">About us</Link></li>
            <li><Link to="/pages/terms" className="hover:text-market-700">Terms of service</Link></li>
            <li><Link to="/pages/privacy" className="hover:text-market-700">Privacy policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-paper-200 px-4 py-4 text-center text-xs text-ink-500 sm:px-6 lg:px-8">
        © {new Date().getFullYear()} Marketside. All rights reserved.
      </div>
    </footer>
  );
}
