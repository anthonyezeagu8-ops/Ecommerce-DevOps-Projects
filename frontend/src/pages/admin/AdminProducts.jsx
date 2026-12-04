import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useProducts } from '../../hooks/useProducts';
import { useDeleteProduct } from '../../hooks/useProductMutations';
import { formatNaira } from '../../utils/format';
import PageLoader from '../../components/PageLoader';

export default function AdminProducts() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useProducts({ page, limit: 15 });
  const deleteProduct = useDeleteProduct();

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete "${name}"? This cannot be undone.`)) {
      deleteProduct.mutate(id);
    }
  };

  return (
    <div>
      <Helmet><title>Manage products — Marketside admin</title></Helmet>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink-900">Products</h1>
        <Link to="/admin/products/new" className="btn btn-primary">
          <Plus size={16} /> Add product
        </Link>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-paper-200 bg-paper-100 text-left">
                <th className="p-3 font-medium text-ink-500">Product</th>
                <th className="p-3 font-medium text-ink-500">Category</th>
                <th className="p-3 font-medium text-ink-500">Price</th>
                <th className="p-3 font-medium text-ink-500">Stock</th>
                <th className="p-3 font-medium text-ink-500">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {data?.products?.map((product) => (
                <tr key={product._id} className="border-b border-paper-100">
                  <td className="flex items-center gap-3 p-3">
                    {product.images?.[0] && (
                      <img src={product.images[0].url} alt="" className="h-10 w-10 rounded object-cover" />
                    )}
                    <span className="font-medium text-ink-900">{product.name}</span>
                  </td>
                  <td className="p-3 text-ink-700">{product.category?.name}</td>
                  <td className="p-3 text-ink-700">{formatNaira(product.price)}</td>
                  <td className="p-3 text-ink-700">{product.stock}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${product.isActive ? 'bg-market-100 text-market-700' : 'bg-paper-200 text-ink-500'}`}>
                      {product.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link to={`/admin/products/${product._id}/edit`} className="rounded p-1.5 text-ink-700 hover:bg-paper-100" aria-label="Edit">
                        <Pencil size={15} />
                      </Link>
                      <button onClick={() => handleDelete(product._id, product.name)} className="rounded p-1.5 text-clay-600 hover:bg-clay-100" aria-label="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data?.pagination?.totalPages > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {Array.from({ length: data.pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`h-8 w-8 rounded text-sm ${p === page ? 'bg-market-600 text-paper-50' : 'bg-paper-100 text-ink-700'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
