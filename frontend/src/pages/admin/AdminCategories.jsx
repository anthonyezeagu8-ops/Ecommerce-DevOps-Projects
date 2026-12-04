import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { categorySchema } from '../../validators/productSchemas';
import { useCategories } from '../../hooks/useCategories';
import { useCreateCategory, useDeleteCategory } from '../../hooks/useCategoryMutations';
import FormField from '../../components/FormField';
import PageLoader from '../../components/PageLoader';

export default function AdminCategories() {
  const { data: categories, isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(categorySchema) });

  const onSubmit = (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });
    createCategory.mutate(formData, {
      onSuccess: () => {
        reset();
        setShowForm(false);
      },
    });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete category "${name}"?`)) deleteCategory.mutate(id);
  };

  return (
    <div>
      <Helmet><title>Categories — Marketside admin</title></Helmet>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink-900">Categories</h1>
        <button onClick={() => setShowForm((v) => !v)} className="btn btn-primary">
          <Plus size={16} /> Add category
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="card mb-6 grid gap-4 p-5 sm:grid-cols-2">
          <FormField label="Category name" error={errors.name}>
            <input {...register('name')} className="field-input" />
          </FormField>
          <FormField label="Parent category (optional)" error={errors.parent}>
            <select {...register('parent')} className="field-input">
              <option value="">None (top-level)</option>
              {categories?.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Description" error={errors.description}>
            <input {...register('description')} className="field-input" />
          </FormField>
          <div className="flex items-end gap-2">
            <button type="submit" disabled={createCategory.isPending} className="btn btn-primary">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
          </div>
        </form>
      )}

      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="card divide-y divide-paper-200">
          {categories?.map((cat) => (
            <div key={cat._id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-ink-900">{cat.name}</p>
                {cat.description && <p className="text-sm text-ink-500">{cat.description}</p>}
                {cat.subCategories?.length > 0 && (
                  <p className="mt-1 text-xs text-ink-500">
                    {cat.subCategories.length} sub-categor{cat.subCategories.length === 1 ? 'y' : 'ies'}
                  </p>
                )}
              </div>
              <button onClick={() => handleDelete(cat._id, cat.name)} className="rounded p-1.5 text-clay-600 hover:bg-clay-100" aria-label="Delete category">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
