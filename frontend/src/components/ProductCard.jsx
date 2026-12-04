import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import clsx from 'clsx';
import { formatNaira } from '../utils/format';
import { useAddToWishlist, useRemoveFromWishlist, useWishlist } from '../hooks/useWishlist';
import { useIsAuthenticated } from '../hooks/useAuth';
import { useAddCartItem } from '../hooks/useCart';
import { toast } from 'react-toastify';

export default function ProductCard({ product }) {
  const isAuthenticated = useIsAuthenticated();
  const { data: wishlist } = useWishlist();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const addCartItem = useAddCartItem();

  const isWishlisted = wishlist?.products?.some((p) => (p._id || p) === product._id);
  const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const inStock = product.stock > 0;

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please log in to save items to your wishlist.');
      return;
    }
    if (isWishlisted) removeFromWishlist.mutate(product._id);
    else addToWishlist.mutate(product._id);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please log in to add items to your cart.');
      return;
    }
    addCartItem.mutate({ productId: product._id, quantity: 1 });
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="card group relative flex flex-col overflow-hidden transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-paper-100">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-300">
            <span className="font-display text-sm">No image</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-sm transition hover:bg-white"
        >
          <Heart size={16} className={clsx(isWishlisted && 'fill-clay-600 text-clay-600')} />
        </button>

        {!inStock && (
          <span className="absolute left-2 top-2 rounded bg-ink-900/85 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-paper-50">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="line-clamp-1 text-xs font-medium uppercase tracking-wide text-ink-500">
          {product.category?.name}
        </p>
        <h3 className="line-clamp-2 font-display text-base leading-snug text-ink-900">{product.name}</h3>

        {product.ratingsCount > 0 && (
          <div className="flex items-center gap-1 text-xs text-ink-500">
            <Star size={13} className="fill-gold-500 text-gold-500" />
            <span>
              {product.ratingsAverage?.toFixed(1)} ({product.ratingsCount})
            </span>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="price-tag text-sm">{formatNaira(product.price)}</span>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!inStock || addCartItem.isPending}
            className="btn btn-secondary !px-3 !py-1.5 text-xs disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </div>
    </Link>
  );
}
