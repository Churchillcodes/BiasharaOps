import { z } from 'zod';
import { objectIdSchema } from '../../middleware/validate.js';

export const listCategoriesSchema = {
  query: z.object({
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const createCategorySchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Category name is required').max(80),
    description: z.string().trim().max(300).optional().default(''),
  }),
};

export const updateCategorySchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      description: z.string().trim().max(300).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
};

export const listProductsSchema = {
  query: z.object({
    search: z.string().trim().max(100).optional(),
    categoryId: objectIdSchema.optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const productIdParamsSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const createProductSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Product name is required').max(140),
    sku: z
      .string()
      .trim()
      .max(60)
      .optional()
      .transform((v) => (v ? v : undefined)),
    description: z.string().trim().max(500).optional().default(''),
    categoryId: objectIdSchema,
    sellingPrice: z.coerce.number().min(0, 'Selling price cannot be negative'),
    openingStock: z.coerce.number().int().min(0, 'Opening stock cannot be negative').optional().default(0),
    reorderThreshold: z.coerce.number().int().min(0, 'Reorder threshold cannot be negative').optional().default(0),
    isActive: z.boolean().optional().default(true),
  }),
};

export const updateProductSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(140).optional(),
      sku: z.string().trim().max(60).optional(),
      description: z.string().trim().max(500).optional(),
      categoryId: objectIdSchema.optional(),
      sellingPrice: z.coerce.number().min(0).optional(),
      reorderThreshold: z.coerce.number().int().min(0).optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
};
