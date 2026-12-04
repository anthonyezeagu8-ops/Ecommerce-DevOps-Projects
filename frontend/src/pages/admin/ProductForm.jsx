import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X } from 'lucide-react';
import { productSchema } from '../../validators/productSchemas';
import { useCategories } from '../../hooks/useCategories';
import { useProduct } from '../../hooks/useProducts';
import { useCreateProduct, useUpdateProduct } from '../../hooks/useProductMutations';
import FormField from '../../components/FormField';
import PageLoader from '../../components/PageLoader';

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: categories } = useCategories();
  const { data: existingProduct, isLoading: productLoading } = useProduct(id);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const [files, setFiles] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(productSchema) });

  useEffect(() => {
    if (isEdit && existingProduct) {
      reset({
        name: existingProduct.name,
        description: existingProduct.description,
        shortDescription: existingProduct.shortDescription || '',
        price: existingProduct.price,
        compareAtPrice: existingProduct.compareAtPrice || '',
        category: existingProduct.category?._id,
        brand: existingProduct.brand || '',
        stock: existingProduct.stock,
        weightGrams: existingProduct.weightGrams || 0,
        tags: (existingProduct.tags || []).join(', '),
        isFeatured: existingProduct.isFeatured,
      });
    }
  }, [isEdit, existingProduct, reset]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    multiple: true,
    onDrop: (accepted) => setFiles((prev) => [...prev, ...accepted]),
  });

  const removeFile = (index) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const onSubmit = (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== '') formData.append(key, value);
    });
    files.forEach((file) => formData.append('images', file));

    if (isEdit) {
      updateProduct.mutate({ id, formData }, { onSuccess: () => navigate('/admin/products') });
    } else {
      createProduct.mutate(formData, { onSuccess: () => navigate('/admin/products') });
    }
  };

  if (isEdit && productLoading) return <PageLoader />;

  const isSubmitting = createProduct.isPending || updateProduct.isPending;

  return (
    <div className="max-w-3xl">
      <Helmet><title>{isEdit ? 'Edit product' : 'New product'} — Marketside admin</title></Helmet>
      <h1 className="mb-6 font-display text-2xl text-ink-900">{isEdit ? 'Edit product' : 'New product'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-6">
        <FormField label="Product name" error={errors.name}>
          <input {...register('name')} className="field-input" />
        </FormField>

        <FormField label="Short description" error={errors.shortDescription}>
          <input {...register('shortDescription')} className="field-input" />
        </FormField>

        <FormField label="Full description" error={errors.description}>
          <textarea {...register('description')} rows={5} className="field-input resize-none" />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Price (₦)" error={errors.price}>
            <input type="number" step="0.01" {...register('price')} className="field-input" />
          </FormField>
          <FormField label="Compare-at price (₦)" error={errors.compareAtPrice}>
            <input type="number" step="0.01" {...register('compareAtPrice')} className="field-input" />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Category" error={errors.category}>
            <select {...register('category')} className="field-input">
              <option value="">Select a category</option>
              {categories?.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Brand" error={errors.brand}>
            <input {...register('brand')} className="field-input" />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Stock quantity" error={errors.stock}>
            <input type="number" {...register('stock')} className="field-input" />
          </FormField>
          <FormField label="Weight (grams)" error={errors.weightGrams}>
            <input type="number" {...register('weightGrams')} className="field-input" />
          </FormField>
        </div>

        <FormField label="Tags (comma separated)" error={errors.tags}>
          <input {...register('tags')} placeholder="wireless, audio, electronics" className="field-input" />
        </FormField>

        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" {...register('isFeatured')} /> Feature on homepage
        </label>

        <div>
          <p className="field-label">Product images</p>
          <div
            {...getRootProps()}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-6 text-center transition ${
              isDragActive ? 'border-market-600 bg-market-100' : 'border-paper-200'
            }`}
          >
            <input {...getInputProps()} />
            <UploadCloud size={24} className="text-ink-300" />
            <p className="text-sm text-ink-500">Drag & drop images here, or click to browse</p>
          </div>

          {files.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {files.map((file, idx) => (
                <div key={idx} className="relative h-16 w-16 overflow-hidden rounded-md border border-paper-200">
                  <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center bg-ink-900/70 text-white"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {isEdit && existingProduct?.images?.length > 0 && (
            <div className="mt-3">
              <p className="mb-1 text-xs text-ink-500">Existing images (new uploads will be added alongside these)</p>
              <div className="flex flex-wrap gap-2">
                {existingProduct.images.map((img) => (
                  <img key={img.publicId || img.url} src={img.url} alt="" className="h-16 w-16 rounded-md border border-paper-200 object-cover" />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="btn btn-primary">
            {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn btn-ghost">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
