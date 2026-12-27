import { z } from 'zod';

/*
 * API contracts. Each schema does two jobs:
 *  1. validates the response at run time (contract testing);
 *  2. generates the TypeScript type used across the project (z.infer).
 */

export const tokenSchema = z.object({
  access_token: z.string().min(20),
  token_type: z.literal('bearer'),
  expires_in: z.number().positive(),
});

export const userSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  address: z.object({
    street: z.string().nullable(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    country: z.string().nullable(),
    postal_code: z.string().nullable(),
  }),
});

export const brandSchema = z.object({ id: z.string(), name: z.string(), slug: z.string() });

export const productSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string().nullable(),
  price: z.number().positive(),
  is_location_offer: z.boolean(),
  is_rental: z.boolean(),
  // Guests get true/false; administrators get the quantity in stock.
  in_stock: z.union([z.boolean(), z.number()]).nullable(),
  is_eco_friendly: z.boolean(),
  brand: z.object({ id: z.string(), name: z.string() }),
  category: z.object({ id: z.string(), name: z.string() }),
  product_image: z.object({ id: z.string(), file_name: z.string() }),
});

export const pageOf = <T extends z.ZodType>(item: T) =>
  z.object({
    current_page: z.number(),
    data: z.array(item),
    last_page: z.number(),
    per_page: z.number(),
    total: z.number(),
  });

export const productPageSchema = pageOf(productSchema);

export const cartSchema = z.object({
  id: z.string(),
  additional_discount_percentage: z.number().nullable(),
  cart_items: z.array(
    z.object({
      id: z.string(),
      quantity: z.number().int().positive(),
      product_id: z.string(),
      product: z.object({ id: z.string(), name: z.string(), price: z.number() }),
    }),
  ),
});

export const invoiceSchema = z.object({
  id: z.string(),
  invoice_number: z.string().regex(/^INV-\d+$/),
  billing_street: z.string(),
  billing_city: z.string(),
  billing_country: z.string(),
  subtotal: z.number(),
  total: z.number(),
});

export const favoriteSchema = z.object({ id: z.string(), product_id: z.string() });

export type User = z.infer<typeof userSchema>;
export type Product = z.infer<typeof productSchema>;
export type Brand = z.infer<typeof brandSchema>;
export type Invoice = z.infer<typeof invoiceSchema>;
