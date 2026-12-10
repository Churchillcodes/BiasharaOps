import { z } from 'zod';
import { objectIdSchema } from '../../middleware/validate.js';

export const listUsersSchema = {
  query: z.object({
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const userIdParamsSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const createUserSchema = {
  body: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email is required').max(120),
    password: z.string().min(8, 'Password must be at least 8 characters').max(200),
  }),
};

export const updateUserSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      fullName: z.string().trim().min(2).max(120).optional(),
      email: z.string().trim().email().max(120).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
};

export const updateUserStatusSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    isActive: z.boolean(),
  }),
};
