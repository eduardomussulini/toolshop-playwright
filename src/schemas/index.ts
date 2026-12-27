import { z } from 'zod';

/*
 * Contratos da API. Cada schema serve para duas coisas:
 *  1. validar a resposta em tempo de execução (teste de contrato);
 *  2. gerar o tipo TypeScript usado no resto do projeto (z.infer).
 */

export const tokenSchema = z.object({
  access_token: z.string().min(20),
  token_type: z.literal('bearer'),
  expires_in: z.number().positive(),
});

export const usuarioSchema = z.object({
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

export const marcaSchema = z.object({ id: z.string(), name: z.string(), slug: z.string() });

export const produtoSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string().nullable(),
  price: z.number().positive(),
  is_location_offer: z.boolean(),
  is_rental: z.boolean(),
  // Visitante recebe true/false; o administrador recebe a quantidade em estoque.
  in_stock: z.union([z.boolean(), z.number()]).nullable(),
  is_eco_friendly: z.boolean(),
  brand: z.object({ id: z.string(), name: z.string() }),
  category: z.object({ id: z.string(), name: z.string() }),
  product_image: z.object({ id: z.string(), file_name: z.string() }),
});

export const paginaDe = <T extends z.ZodType>(item: T) =>
  z.object({
    current_page: z.number(),
    data: z.array(item),
    last_page: z.number(),
    per_page: z.number(),
    total: z.number(),
  });

export const paginaDeProdutosSchema = paginaDe(produtoSchema);

export const carrinhoSchema = z.object({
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

export const faturaSchema = z.object({
  id: z.string(),
  invoice_number: z.string().regex(/^INV-\d+$/),
  billing_street: z.string(),
  billing_city: z.string(),
  billing_country: z.string(),
  subtotal: z.number(),
  total: z.number(),
});

export const favoritoSchema = z.object({ id: z.string(), product_id: z.string() });

export type Usuario = z.infer<typeof usuarioSchema>;
export type Produto = z.infer<typeof produtoSchema>;
export type Marca = z.infer<typeof marcaSchema>;
export type Fatura = z.infer<typeof faturaSchema>;
