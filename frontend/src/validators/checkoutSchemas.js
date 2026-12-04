import { z } from 'zod';

export const addressSchema = z.object({
  label: z.string().optional(),
  fullName: z.string().min(1, 'Full name is required'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  line1: z.string().min(1, 'Address line is required'),
  line2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postalCode: z.string().optional(),
  country: z.string().min(1, 'Country is required'),
  isDefault: z.boolean().optional(),
});
