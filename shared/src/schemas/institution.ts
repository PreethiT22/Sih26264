import { z } from 'zod';
import { createApiResponseSchema, PaginationMetaSchema } from './common.js';

export const InstitutionSchema = z.object({
  id: z.string(),
  aicteId: z.string().optional(),
  name: z.string(),
  normalizedName: z.string(),
  aliases: z.array(z.string()).default([]),
  state: z.string(),
  city: z.string(),
  pincode: z.string(),
  address: z.string(),
  region: z.string(),
  type: z.enum(['Government', 'Private Unaided', 'Deemed', 'University Dept']),
  status: z.enum(['Approved', 'Under Scrutiny', 'Show Cause', 'Withdrawn', 'Notice Issued']).default('Approved'),
  academicYear: z.string().default('2025-2026'),
  approvedIntake: z.number().int().nonnegative().default(0),
  activeCaseCount: z.number().int().nonnegative().default(0),
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('LOW'),
  createdAt: z.string(),
  updatedAt: z.string()
});
export type Institution = z.infer<typeof InstitutionSchema>;

export const InstitutionListQuerySchema = z.object({
  search: z.string().optional(),
  region: z.string().optional(),
  state: z.string().optional(),
  type: z.string().optional(),
  status: z.string().optional(),
  riskLevel: z.string().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(20)
});
export type InstitutionListQuery = z.infer<typeof InstitutionListQuerySchema>;

export const InstitutionListResponseSchema = createApiResponseSchema(
  z.object({
    institutions: z.array(InstitutionSchema),
    pagination: PaginationMetaSchema
  })
);
export type InstitutionListResponse = z.infer<typeof InstitutionListResponseSchema>;

export const InstitutionDetailResponseSchema = createApiResponseSchema(InstitutionSchema);
export type InstitutionDetailResponse = z.infer<typeof InstitutionDetailResponseSchema>;

export const ResolveCandidateSchema = z.object({
  institutionId: z.string(),
  name: z.string(),
  aicteId: z.string().optional(),
  score: z.number(),
  confidence: z.enum(['CONFIDENT', 'NEEDS_REVIEW', 'UNRESOLVED']),
  evidence: z.array(z.string()),
  matchType: z.enum(['EXACT_ID', 'FUZZY_NAME_ADDRESS', 'ALIAS_MATCH'])
});
export type ResolveCandidate = z.infer<typeof ResolveCandidateSchema>;

export const InstitutionResolutionResponseSchema = createApiResponseSchema(
  z.object({
    query: z.string(),
    outcome: z.enum(['CONFIDENT', 'NEEDS_REVIEW', 'UNRESOLVED']),
    candidates: z.array(ResolveCandidateSchema)
  })
);
export type InstitutionResolutionResponse = z.infer<typeof InstitutionResolutionResponseSchema>;
