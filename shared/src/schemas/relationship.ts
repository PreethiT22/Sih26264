import { z } from 'zod';
import { createApiResponseSchema, PaginationMetaSchema } from './common.js';

export const FeatureContributionSchema = z.object({
  feature: z.string(),
  label: z.string(),
  value: z.number(),
  contribution: z.number(), // w_i * x_i
  direction: z.enum(['SUPPORTING', 'OPPOSING']),
  evidenceText: z.string()
});
export type FeatureContribution = z.infer<typeof FeatureContributionSchema>;

export const RelationshipStatusSchema = z.enum([
  'SUGGESTED',
  'CONFIRMED',
  'REJECTED',
  'DEFERRED'
]);
export type RelationshipStatus = z.infer<typeof RelationshipStatusSchema>;

export const RelationshipPairSchema = z.object({
  id: z.string(),
  canonicalPairKey: z.string(), // sorted "id1_id2" to prevent duplicate mirrored pairs
  sourceCaseId: z.string(),
  targetCaseId: z.string(),
  institutionId: z.string(),
  institutionName: z.string(),
  overallScore: z.number().min(0).max(1),
  status: RelationshipStatusSchema.default('SUGGESTED'),
  supportingEvidence: z.array(FeatureContributionSchema),
  opposingEvidence: z.array(FeatureContributionSchema),
  features: z.object({
    sameInstitutionConfidence: z.number(),
    categoryMatch: z.number(),
    tagJaccard: z.number(),
    lexicalBm25: z.number(),
    timeDecay: z.number(),
    crossBureauFlag: z.number(),
    distinctIssuePenalty: z.number()
  }),
  reviewedByOfficerId: z.string().optional(),
  reviewedByOfficerName: z.string().optional(),
  reviewedAt: z.string().optional(),
  reviewNotes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});
export type RelationshipPair = z.infer<typeof RelationshipPairSchema>;

export const RelationshipReviewRequestSchema = z.object({
  verdict: z.enum(['CONFIRMED', 'REJECTED', 'DEFERRED']),
  notes: z.string().optional()
});
export type RelationshipReviewRequest = z.infer<typeof RelationshipReviewRequestSchema>;

export const RelationshipListResponseSchema = createApiResponseSchema(
  z.object({
    relationships: z.array(RelationshipPairSchema),
    pagination: PaginationMetaSchema
  })
);
export type RelationshipListResponse = z.infer<typeof RelationshipListResponseSchema>;

export const RelationshipDetailResponseSchema = createApiResponseSchema(RelationshipPairSchema);
export type RelationshipDetailResponse = z.infer<typeof RelationshipDetailResponseSchema>;
