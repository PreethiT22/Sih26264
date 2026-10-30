import { z } from 'zod';
import { BureauSchema } from './auth.js';
import { ActionTypeSchema } from './case.js';
import { createApiResponseSchema } from './common.js';

export const ConflictSeveritySchema = z.enum(['NONE', 'DUPLICATE', 'CONTRADICTION', 'OVERLAP']);
export type ConflictSeverity = z.infer<typeof ConflictSeveritySchema>;

export const ConflictItemSchema = z.object({
  id: z.string(),
  severity: ConflictSeveritySchema,
  ruleCode: z.string(),
  ruleTitle: z.string(),
  ruleDescription: z.string(),
  proposedActionType: ActionTypeSchema,
  conflictingCaseId: z.string(),
  conflictingCaseNumber: z.string(),
  conflictingBureau: BureauSchema,
  conflictingActionTitle: z.string(),
  conflictingActionDate: z.string(),
  daysSinceConflictingAction: z.number(),
  recommendation: z.string()
});
export type ConflictItem = z.infer<typeof ConflictItemSchema>;

export const ActionPreviewRequestSchema = z.object({
  actionType: ActionTypeSchema,
  title: z.string(),
  description: z.string(),
  targetDocumentType: z.string().optional(),
  targetInspectionDate: z.string().optional()
});
export type ActionPreviewRequest = z.infer<typeof ActionPreviewRequestSchema>;

export const ActionPreviewResponseSchema = createApiResponseSchema(
  z.object({
    hasConflict: z.boolean(),
    highestSeverity: ConflictSeveritySchema,
    conflicts: z.array(ConflictItemSchema),
    isLockedByOtherOfficer: z.boolean(),
    lockedBy: z.object({
      officerId: z.string(),
      officerName: z.string(),
      bureau: BureauSchema,
      lockedAt: z.string()
    }).optional(),
    availableOptions: z.array(z.enum(['COORDINATE', 'REVIEW_EXISTING', 'PROCEED_OVERRIDE', 'DEFER']))
  })
);
export type ActionPreviewResponse = z.infer<typeof ActionPreviewResponseSchema>;
