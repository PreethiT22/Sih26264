import { z } from 'zod';

export const ErrorDetailsSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
  requestId: z.string().optional()
});

export type ErrorDetails = z.infer<typeof ErrorDetailsSchema>;

export const ApiErrorResponseSchema = z.object({
  success: z.literal(false),
  error: ErrorDetailsSchema,
  requestId: z.string()
});

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

export function createApiResponseSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    data: dataSchema,
    meta: z.record(z.unknown()).optional(),
    requestId: z.string()
  });
}

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  cursor: z.string().optional(),
  sortBy: z.string().optional(),
  sortDir: z.enum(['asc', 'desc']).default('desc')
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export const PaginationMetaSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
  hasMore: z.boolean(),
  nextCursor: z.string().optional()
});

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;
