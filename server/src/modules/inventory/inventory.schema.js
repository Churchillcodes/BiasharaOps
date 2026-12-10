import { z } from 'zod';
import { MOVEMENT_TYPES } from '../../constants/statuses.js';
import { objectIdSchema } from '../../middleware/validate.js';

export const listMovementsSchema = {
  query: z.object({
    productId: objectIdSchema.optional(),
    type: z.enum(Object.values(MOVEMENT_TYPES)).optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const listLowStockSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
};

export const recordMovementSchema = {
  body: z
    .object({
      productId: objectIdSchema,
      type: z.enum([MOVEMENT_TYPES.STOCK_IN, MOVEMENT_TYPES.ADJUSTMENT]),
      quantityChange: z.coerce.number().int('Quantity change must be a whole number'),
      note: z.string().trim().max(300).optional().default(''),
    })
    .superRefine((data, ctx) => {
      if (data.type === MOVEMENT_TYPES.STOCK_IN && data.quantityChange <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['quantityChange'],
          message: 'Stock-in quantity must be greater than zero',
        });
      }
      if (data.type === MOVEMENT_TYPES.ADJUSTMENT) {
        if (data.quantityChange === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['quantityChange'],
            message: 'Adjustment quantity cannot be zero',
          });
        }
        if (!data.note || data.note.trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['note'],
            message: 'A note is required for stock adjustments',
          });
        }
      }
    }),
};
