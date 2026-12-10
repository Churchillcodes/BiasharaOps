import { z } from 'zod';
import { BUSINESS_STATUSES } from '../../constants/statuses.js';
import { objectIdSchema } from '../../middleware/validate.js';

export const listBusinessesSchema = {
  query: z.object({
    search: z.string().trim().max(100).optional(),
    status: z.enum(Object.values(BUSINESS_STATUSES)).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const businessIdParamsSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const createBusinessSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Business name is required').max(120),
    type: z.string().trim().min(2, 'Business type is required').max(80),
    email: z.string().trim().email('Valid email is required').max(120),
    phone: z.string().trim().min(6, 'Valid phone number is required').max(30),
  }),
};

export const updateBusinessSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      type: z.string().trim().min(2).max(80).optional(),
      email: z.string().trim().email().max(120).optional(),
      phone: z.string().trim().min(6).max(30).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
};

export const updateBusinessStatusSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(Object.values(BUSINESS_STATUSES)),
  }),
};

export const createInitialAdminSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email is required').max(120),
    password: z.string().min(8, 'Password must be at least 8 characters').max(200),
  }),
};

export const listAuditLogsSchema = {
  query: z.object({
    businessId: objectIdSchema.optional(),
    action: z.string().trim().max(80).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};
