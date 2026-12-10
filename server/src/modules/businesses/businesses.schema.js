import { z } from 'zod';

export const updateSettingsSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Business name is required').max(120).optional(),
      type: z.string().trim().min(2, 'Business type is required').max(80).optional(),
      email: z.string().trim().email('Valid email is required').max(120).optional(),
      phone: z.string().trim().min(6, 'Phone number is required').max(30).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
};
