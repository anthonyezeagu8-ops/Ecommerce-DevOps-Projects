import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { Star, Heart, Minus, Plus, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';
import { useProduct } from '../hooks/useProducts';
import { useProductReviews, useCreateReview } from '../hooks/useReviews';
import { useAddCartItem } from '../hooks/useCart';
import { useAddToWishlist, useRemoveFromWishlist, useWishlist } from '../hooks/useWishlist';
import { useIsAuthenticated } from '../hooks/useAuth';
import { formatNaira, formatDate } from '../utils/format';
import PageLoader from '../components/PageLoader';
import ErrorNotice from '../components/ErrorNotice';
import { toast } from 'react-toastify';

export default function ProductDetail() {
  const { id } = useParams();
  const { data: product, isLoading, isError } = useProduct(id);
  const { data: reviews } = useProductReviews(id);
  const { data: wishlist } = useWishlist();
  const isAuthenticated = useIsAuthenticated();

  const addCartItem = useAddCartItem();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const createReview = useCreateReview(id);

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  if (isLoading) return <PageLoader />;
  if (isError || !product) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorNotice message="Product not found." /></div>;

  const isWishlisted = wishlist?.products?.some((p) => (p._id || p) === product._id);
  const variantGroups = Object.groupBy
    ? Object.groupBy(product.variants || [], (v) => v.name)
    : (product.variants || []).reduce((acc, v) => {
        acc[v.name] = acc[v.name] || [];
        acc[v.name].push(v);
        return acc;
      }, {});

  const effectiveStock = selectedVariant ? selectedVariant.stock : product.stock;
  const effectivePrice = product.price + (selectedVariant?.priceModifier || 0);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.info('Please log in to add items to your cart.');
      return;
    }
    addCartItem.mutate({ productId: product._id, quantity, variantId: selectedVariant?._id || null });
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      toast.info('Please log in to save items to your wishlist.');
      return;
    }
    if (isWishlisted) removeFromWishlist.mutate(product._id);
    else addToWishlist.mutate(product._id);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    createReview.mutate(reviewForm, {
      onSuccess: () => setReviewForm({ rating: 5, title: '', comment: '' }),
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Helmet>
        <title>{product.name} — Marketside</title>
      </Helmet>

      <nav className="mb-6 text-sm text-ink-500">
        <Link to="/products" className="hover:text-market-700">Shop</Link>
        {product.category?.name && (
          <>
            {' / '}
            <Link to={`/products?category=${product.category._id}`} className="hover:text-market-700">
              {product.category.name}
            </Link>
          </>
        )}
        {' / '}
        <span className="text-ink-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-square overflow-hidden rounded-lg border border-paper-200 bg-paper-100">
            {product.images?.[activeImage] ? (
              <img src={product.images[activeImage].url} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-ink-300">No image</div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, idx) => (
                <button
                  key={img.url}
                  onClick={() => setActiveImage(idx)}
                  className={clsx(
                    'h-16 w-16 overflow-hidden rounded-md border-2',
                    idx === activeImage ? 'border-market-600' : 'border-transparent'
                  )}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-500">{product.category?.name}</p>
          <h1 className="font-display text-3xl text-ink-900">{product.name}</h1>

          {product.ratingsCount > 0 && (
            <div className="mt-2 flex items-center gap-1.5 text-sm text-ink-700">
              <Star size={15} className="fill-gold-500 text-gold-500" />
              {product.ratingsAverage?.toFixed(1)} · {product.ratingsCount} review
              {product.ratingsCount === 1 ? '' : 's'}
            </div>
          )}

          <div className="mt-4 flex items-baseline gap-3">
            <span className="price-tag text-lg">{formatNaira(effectivePrice)}</span>
            {product.compareAtPrice > effectivePrice && (
              <span className="text-sm text-ink-300 line-through">{formatNaira(product.compareAtPrice)}</span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-700">{product.shortDescription || product.description}</p>

          {Object.keys(variantGroups).length > 0 && (
            <div className="mt-6 space-y-4">
              {Object.entries(variantGroups).map(([groupName, variants]) => (
                <div key={groupName}>
                  <p className="field-label">{groupName}</p>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((variant) => (
                      <button
                        key={variant._id}
                        onClick={() => setSelectedVariant(variant)}
                        disabled={variant.stock === 0}
                        className={clsx(
                          'rounded-md border px-3 py-1.5 text-sm transition',
                          selectedVariant?._id === variant._id
                            ? 'border-market-600 bg-market-100 text-market-700'
                            : 'border-paper-200 hover:border-ink-300',
                          variant.stock === 0 && 'cursor-not-allowed opacity-40'
                        )}
                      >
                        {variant.value}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center rounded-md border border-paper-200">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-ink-700 hover:bg-paper-100"
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span className="w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(effectiveStock || 1, q + 1))}
                className="p-2 text-ink-700 hover:bg-paper-100"
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={effectiveStock === 0 || addCartItem.isPending}
              className="btn btn-primary flex-1"
            >
              {effectiveStock === 0 ? 'Sold out' : 'Add to cart'}
            </button>

            <button
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              className="btn btn-secondary !px-3"
            >
              <Heart size={16} className={clsx(isWishlisted && 'fill-clay-600 text-clay-600')} />
            </button>
          </div>

          {effectiveStock > 0 && effectiveStock <= 10 && (
            <p className="mt-3 text-xs text-clay-600">Only {effectiveStock} left in stock.</p>
          )}

          <div className="mt-8 rounded-md border border-paper-200 bg-paper-100 p-4 text-sm text-ink-700">
            {product.description}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 max-w-2xl">
        <h2 className="mb-6 font-display text-2xl text-ink-900">Reviews</h2>

        {isAuthenticated && (
          <form onSubmit={handleReviewSubmit} className="mb-8 card p-4">
            <p className="field-label">Your rating</p>
            <div className="mb-3 flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                  aria-label={`Rate ${n} stars`}
                >
                  <Star size={20} className={clsx(n <= reviewForm.rating ? 'fill-gold-500 text-gold-500' : 'text-paper-200')} />
                </button>
              ))}
            </div>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              placeholder="Share your experience with this product…"
              className="field-input mb-3 min-h-20 resize-none"
              required
            />
            <button type="submit" disabled={createReview.isPending} className="btn btn-primary">
              Submit review
            </button>
          </form>
        )}

        {reviews?.length === 0 && <p className="text-sm text-ink-500">No reviews yet. Be the first to share your thoughts.</p>}

        <div className="space-y-4">
          {reviews?.map((review) => (
            <div key={review._id} className="border-b border-paper-200 pb-4">
              <div className="mb-1 flex items-center gap-2">
                <div className="flex">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} size={13} className={clsx(i < review.rating ? 'fill-gold-500 text-gold-500' : 'text-paper-200')} />
                  ))}
                </div>
                {review.isVerifiedPurchase && (
                  <span className="flex items-center gap-1 text-xs text-market-700">
                    <CheckCircle2 size={12} /> Verified purchase
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-ink-900">{review.user?.firstName} {review.user?.lastName}</p>
              <p className="mt-1 text-sm text-ink-700">{review.comment}</p>
              <p className="mt-1 text-xs text-ink-300">{formatDate(review.createdAt)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
