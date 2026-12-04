import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';
import ProductCard from '../components/ProductCard';
import PageLoader from '../components/PageLoader';
import EmptyState from '../components/EmptyState';

export default function Wishlist() {
  const { data: wishlist, isLoading } = useWishlist();

  if (isLoading) return <PageLoader />;

  const products = wishlist?.products || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Helmet><title>Your wishlist — Marketside</title></Helmet>
      <h1 className="mb-8 font-display text-3xl text-ink-900">Your wishlist</h1>

      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          message="Tap the heart icon on any product to save it here."
          action={<Link to="/products" className="btn btn-primary">Browse products</Link>}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
