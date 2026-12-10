import { z } from 'zod';

export const salesReportSchema = {
  query: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
  }),
};
