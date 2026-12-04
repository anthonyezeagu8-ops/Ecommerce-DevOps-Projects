import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(1, 'Description is required'),
  shortDescription: z.string().optional(),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  compareAtPrice: z.coerce.number().optional(),
  category: z.string().min(1, 'Category is required'),
  brand: z.string().optional(),
  stock: z.coerce.number().min(0, 'Stock must be zero or more'),
  weightGrams: z.coerce.number().optional(),
  tags: z.string().optional(),
  isFeatured: z.boolean().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  parent: z.string().optional(),
});
