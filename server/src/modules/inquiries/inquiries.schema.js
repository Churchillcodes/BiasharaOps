import { z } from 'zod';
import { INQUIRY_SOURCES, INQUIRY_STATUSES } from '../../constants/statuses.js';
import { objectIdSchema } from '../../middleware/validate.js';

export const listInquiriesSchema = {
  query: z.object({
    search: z.string().trim().max(100).optional(),
    status: z.enum(Object.values(INQUIRY_STATUSES)).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const inquiryIdParamsSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const createInquirySchema = {
  body: z.object({
    customerId: objectIdSchema,
    productId: objectIdSchema.nullable().optional(),
    description: z.string().trim().min(3, 'Description is required').max(500),
    source: z.enum(Object.values(INQUIRY_SOURCES)).default(INQUIRY_SOURCES.WALK_IN),
  }),
};

export const updateInquirySchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      customerId: objectIdSchema.optional(),
      productId: objectIdSchema.nullable().optional(),
      description: z.string().trim().min(3).max(500).optional(),
      source: z.enum(Object.values(INQUIRY_SOURCES)).optional(),
      status: z.enum([INQUIRY_STATUSES.IN_PROGRESS, INQUIRY_STATUSES.CLOSED]).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
};
