import { z } from 'zod';
import { objectIdSchema } from '../../middleware/validate.js';

export const listCustomersSchema = {
  query: z.object({
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const customerIdParamsSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const createCustomerSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Customer name is required').max(120),
    phone: z.string().trim().min(6, 'Phone number is required').max(30),
    email: z.string().trim().email('Invalid email').max(120).optional().or(z.literal('')),
    address: z.string().trim().max(250).optional().default(''),
    notes: z.string().trim().max(500).optional().default(''),
  }),
};

export const updateCustomerSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      phone: z.string().trim().min(6).max(30).optional(),
      email: z.string().trim().email('Invalid email').max(120).optional().or(z.literal('')),
      address: z.string().trim().max(250).optional(),
      notes: z.string().trim().max(500).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
};
