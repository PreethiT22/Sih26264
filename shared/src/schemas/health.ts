import { z } from 'zod';
import { createApiResponseSchema } from './common.js';

export const HealthStatusSchema = z.enum(['ok', 'degraded', 'error']);
export type HealthStatus = z.infer<typeof HealthStatusSchema>;

export const HealthDataSchema = z.object({
  status: HealthStatusSchema,
  version: z.string(),
  timestamp: z.string(),
  uptime: z.number(),
  database: z.object({
    status: z.enum(['connected', 'disconnected', 'error']),
    type: z.string(),
    collections: z.record(z.number()),
    storagePath: z.string().optional()
  }),
  jobs: z.object({
    pending: z.number(),
    running: z.number(),
    completed: z.number(),
    failed: z.number()
  })
});

export type HealthData = z.infer<typeof HealthDataSchema>;

export const HealthResponseSchema = createApiResponseSchema(HealthDataSchema);
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
