import { z } from 'zod';

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email is required').max(120),
    password: z.string().min(1, 'Password is required').max(200),
  }),
};
