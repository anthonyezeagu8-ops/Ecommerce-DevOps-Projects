import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';

export default function Home() {
  const { data: categories } = useCategories();
  const { data: featuredData, isLoading } = useProducts({ isFeatured: true, limit: 8 });
  const { data: newData } = useProducts({ sort: '-createdAt', limit: 4 });

  return (
    <>
      <Helmet>
        <title>Marketside — Shop the everyday, well made</title>
      </Helmet>

      {/* Hero: a ledger-style price board, the most characteristic object in a market */}
      <section className="border-b border-paper-200 bg-ink-900 text-paper-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center lg:px-8">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-gold-500">Today's board</p>
            <h1 className="font-display text-4xl leading-tight sm:text-5xl">
              Everyday goods,
              <br />
              priced honestly.
            </h1>
            <p className="mt-4 max-w-md text-paper-200">
              No inflated tags, no surprise fees at checkout. Just what things cost, and what they're worth —
              shipped across Nigeria.
            </p>
            <Link to="/products" className="btn btn-primary mt-6 w-fit">
              Browse the shop <ArrowRight size={16} />
            </Link>
          </div>

          <div className="rounded-lg border border-ink-700 bg-ink-900 p-5 font-mono text-sm">
            <p className="mb-3 text-xs uppercase tracking-wide text-ink-300">Sample board</p>
            <ul className="space-y-2">
              {(newData?.products?.length ? newData.products : Array.from({ length: 3 })).slice(0, 4).map((p, i) => (
                <li key={p?._id || i} className="flex items-center justify-between border-b border-ink-700 pb-2">
                  <span className="truncate text-paper-100">{p?.name || '—'}</span>
                  <span className="text-gold-500">{p ? `₦${p.price?.toLocaleString()}` : '—'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-paper-200 bg-paper-100">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 text-sm text-ink-700 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Truck size={18} className="text-market-600" /> Nationwide delivery
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-market-600" /> Secure payment via Paystack
          </div>
          <div className="flex items-center gap-2">
            <RotateCcw size={18} className="text-market-600" /> Easy order cancellation
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-2xl text-ink-900">Shop by category</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="card flex flex-col items-center gap-2 p-4 text-center transition hover:shadow-md"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-market-100 font-display text-lg text-market-700">
                  {cat.name.charAt(0)}
                </div>
                <span className="line-clamp-1 text-sm font-medium text-ink-900">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl text-ink-900">Featured this week</h2>
          <Link to="/products" className="text-sm font-medium text-market-700 hover:underline">
            View all
          </Link>
        </div>

        {isLoading ? (
          <Spinner className="py-12" />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {(featuredData?.products?.length ? featuredData.products : []).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
