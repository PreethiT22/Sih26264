import { z } from 'zod';
import { BureauSchema } from './auth.js';
import { createApiResponseSchema, PaginationMetaSchema } from './common.js';

export const EvidenceVerificationStatusSchema = z.enum(['UNVERIFIED', 'VERIFIED', 'DISPUTED', 'EXPIRED']);
export type EvidenceVerificationStatus = z.infer<typeof EvidenceVerificationStatusSchema>;

export const EvidenceAccessClassificationSchema = z.enum([
  'INTERNAL_BUREAU',
  'CROSS_BUREAU_PERMITTED',
  'RESTRICTED_VIGILANCE'
]);
export type EvidenceAccessClassification = z.infer<typeof EvidenceAccessClassificationSchema>;

export const EvidenceRecordSchema = z.object({
  id: z.string(),
  documentNumber: z.string(), // e.g. "DOC-2026-0812"
  documentType: z.string(),
  title: z.string(),
  description: z.string(),
  institutionId: z.string(),
  institutionName: z.string(),
  sourceCaseId: z.string(),
  sourceCaseNumber: z.string(),
  originatingBureau: BureauSchema,
  receivedAt: z.string(),
  version: z.number().int().positive().default(1),
  verificationStatus: EvidenceVerificationStatusSchema.default('UNVERIFIED'),
  lastVerifiedDate: z.string().optional(),
  verifiedByOfficer: z.string().optional(),
  accessClassification: EvidenceAccessClassificationSchema.default('CROSS_BUREAU_PERMITTED'),
  permittedPurposes: z.array(z.string()).default([]),
  fileReference: z.string(),
  hashSha256: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});
export type EvidenceRecord = z.infer<typeof EvidenceRecordSchema>;

export const EvidenceListResponseSchema = createApiResponseSchema(
  z.object({
    records: z.array(EvidenceRecordSchema),
    pagination: PaginationMetaSchema
  })
);
export type EvidenceListResponse = z.infer<typeof EvidenceListResponseSchema>;
