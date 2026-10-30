import { z } from 'zod';
import { BureauSchema, RoleSchema } from './auth.js';
import { createApiResponseSchema, PaginationMetaSchema } from './common.js';

export const AuditEventTypeSchema = z.enum([
  'CASE_CREATED',
  'ACTION_RECORDED',
  'CONFLICT_OVERRIDDEN',
  'COORDINATION_TASK_CREATED',
  'RELATIONSHIP_CONFIRMED',
  'RELATIONSHIP_REJECTED',
  'RELATIONSHIP_DEFERRED',
  'CASE_TRANSFERRED',
  'EVIDENCE_ACCESSED',
  'EVIDENCE_VERIFIED'
]);
export type AuditEventType = z.infer<typeof AuditEventTypeSchema>;

export const AuditEventSchema = z.object({
  id: z.string(),
  sequenceNumber: z.number().int().positive(),
  eventType: AuditEventTypeSchema,
  entityType: z.enum(['CASE', 'ACTION', 'RELATIONSHIP', 'TASK', 'EVIDENCE']),
  entityId: z.string(),
  actorId: z.string(),
  actorName: z.string(),
  actorBureau: BureauSchema,
  actorRole: RoleSchema,
  actionSummary: z.string(),
  payload: z.record(z.unknown()),
  previousHash: z.string(),
  hash: z.string(),
  at: z.string()
});
export type AuditEvent = z.infer<typeof AuditEventSchema>;

export const AuditEventListResponseSchema = createApiResponseSchema(
  z.object({
    events: z.array(AuditEventSchema),
    pagination: PaginationMetaSchema
  })
);
export type AuditEventListResponse = z.infer<typeof AuditEventListResponseSchema>;

export const AuditVerifyResponseSchema = createApiResponseSchema(
  z.object({
    valid: z.boolean(),
    totalEvents: z.number().int().nonnegative(),
    headHash: z.string(),
    verifiedAt: z.string(),
    firstBrokenLink: z.object({
      sequenceNumber: z.number(),
      expectedHash: z.string(),
      actualHash: z.string(),
      eventId: z.string()
    }).nullable()
  })
);
export type AuditVerifyResponse = z.infer<typeof AuditVerifyResponseSchema>;
