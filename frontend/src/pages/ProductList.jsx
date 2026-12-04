import { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import ErrorNotice from '../components/ErrorNotice';
import { getErrorMessage } from '../api/apiClient';

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
  { value: '-ratingsAverage', label: 'Top rated' },
];

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: categories } = useCategories();

  const params = useMemo(() => {
    const obj = { page: searchParams.get('page') || 1, limit: 12 };
    if (searchParams.get('q')) obj.q = searchParams.get('q');
    if (searchParams.get('category')) obj.category = searchParams.get('category');
    if (searchParams.get('sort')) obj.sort = searchParams.get('sort');
    if (searchParams.get('featured') === 'true') obj.isFeatured = true;
    return obj;
  }, [searchParams]);

  const { data, isLoading, isError, error } = useProducts(params);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const goToPage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', page);
    setSearchParams(next);
  };

  const pagination = data?.pagination;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Helmet>
        <title>{searchParams.get('q') ? `Search: ${searchParams.get('q')}` : 'Shop all products'} — Marketside</title>
      </Helmet>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink-900">
            {searchParams.get('q') ? `Results for "${searchParams.get('q')}"` : 'All products'}
          </h1>
          {pagination && <p className="mt-1 text-sm text-ink-500">{pagination.total} items</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-ink-500" />
            <select
              value={searchParams.get('category') || ''}
              onChange={(e) => updateParam('category', e.target.value)}
              className="field-input !w-auto text-sm"
            >
              <option value="">All categories</option>
              {categories?.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={searchParams.get('sort') || '-createdAt'}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="field-input !w-auto text-sm"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <Spinner className="py-20" size={32} />}
      {isError && <ErrorNotice message={getErrorMessage(error)} />}

      {!isLoading && !isError && data?.products?.length === 0 && (
        <EmptyState
          title="No products found"
          message="Try adjusting your filters or search for something else."
        />
      )}

      {!isLoading && data?.products?.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {data.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {pagination?.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={`h-9 w-9 rounded-md text-sm font-medium transition ${
                    Number(pagination.page) === page
                      ? 'bg-market-600 text-paper-50'
                      : 'bg-paper-100 text-ink-700 hover:bg-paper-200'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
