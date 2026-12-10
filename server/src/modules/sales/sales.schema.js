import { z } from 'zod';
import { SALE_STATUSES } from '../../constants/statuses.js';
import { objectIdSchema } from '../../middleware/validate.js';

const saleLineInputSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1'),
});

export const listSalesSchema = {
  query: z.object({
    status: z.enum(Object.values(SALE_STATUSES)).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const saleIdParamsSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const createSaleSchema = {
  body: z.object({
    customerId: objectIdSchema.nullable().optional(),
    items: z.array(saleLineInputSchema).min(1, 'At least one item is required'),
  }),
};

export const updateSaleSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      customerId: objectIdSchema.nullable().optional(),
      items: z.array(saleLineInputSchema).min(1, 'At least one item is required').optional(),
    })
    .refine((data) => 'customerId' in data || 'items' in data, {
      message: 'At least one field must be provided',
    }),
};
