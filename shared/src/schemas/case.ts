import { z } from 'zod';
import { BureauSchema } from './auth.js';
import { createApiResponseSchema, PaginationMetaSchema } from './common.js';

export const CaseStatusSchema = z.enum([
  'NEW',
  'UNDER_INVESTIGATION',
  'NOTICE_ISSUED',
  'HEARING_SCHEDULED',
  'INSPECTION_ORDERED',
  'ACTION_TAKEN',
  'RESOLVED',
  'CLOSED',
  'TRANSFERRED'
]);
export type CaseStatus = z.infer<typeof CaseStatusSchema>;

export const CasePrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']);
export type CasePriority = z.infer<typeof CasePrioritySchema>;

export const CaseCategorySchema = z.enum([
  'FACULTY_SHORTAGE',
  'INFRASTRUCTURE_DEFICIENCY',
  'EXCESS_FEES',
  'ADMISSION_IRREGULARITY',
  'HARASSMENT_RAGGING',
  'FAKE_DOCUMENTS',
  'UNAPPROVED_PROGRAMME',
  'GOVERNANCE_MALPRACTICE'
]);
export type CaseCategory = z.infer<typeof CaseCategorySchema>;

export const ActionTypeSchema = z.enum([
  'NOTICE_ISSUED',
  'DOCUMENT_DEMAND',
  'SURPRISE_INSPECTION',
  'HEARING_SUMMONS',
  'PENALTY_PROPOSED',
  'CLOSURE_RECOMMENDED',
  'TRANSFER_BUREAU',
  'COORDINATION_MEETING',
  'CASE_NOTE'
]);
export type ActionType = z.infer<typeof ActionTypeSchema>;

export const CaseActionSchema = z.object({
  id: z.string(),
  caseId: z.string(),
  institutionId: z.string(),
  type: ActionTypeSchema,
  title: z.string(),
  description: z.string(),
  bureau: BureauSchema,
  issuedByOfficerId: z.string(),
  issuedByOfficerName: z.string(),
  targetDocumentType: z.string().optional(),
  targetInspectionDate: z.string().optional(),
  responseDeadline: z.string().optional(),
  evidenceIds: z.array(z.string()).default([]),
  overrideReason: z.string().optional(),
  conflictAcknowledged: z.boolean().default(false),
  at: z.string()
});
export type CaseAction = z.infer<typeof CaseActionSchema>;

export const CaseSchema = z.object({
  id: z.string(),
  caseNumber: z.string(), // e.g. "CASE-2026-0042"
  institutionId: z.string(),
  institutionName: z.string(),
  institutionAicteId: z.string().optional(),
  bureau: BureauSchema,
  assignedOfficerId: z.string(),
  assignedOfficerName: z.string(),
  category: CaseCategorySchema,
  issueTags: z.array(z.string()).default([]),
  priority: CasePrioritySchema.default('MEDIUM'),
  status: CaseStatusSchema.default('NEW'),
  title: z.string(),
  description: z.string(),
  complainantType: z.enum(['Student', 'Faculty', 'Parent', 'Anonymous', 'Inspection Team', 'Whistleblower', 'Official']),
  receivedAt: z.string(),
  dueAt: z.string(),
  transferHistory: z.array(
    z.object({
      fromBureau: BureauSchema,
      toBureau: BureauSchema,
      transferredAt: z.string(),
      transferredBy: z.string(),
      reason: z.string()
    })
  ).default([]),
  actions: z.array(CaseActionSchema).default([]),
  linkedCaseIds: z.array(z.string()).default([]),
  hasActiveConflict: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string()
});
export type Case = z.infer<typeof CaseSchema>;

export const CreateCaseRequestSchema = z.object({
  institutionId: z.string(),
  category: CaseCategorySchema,
  issueTags: z.array(z.string()).default([]),
  priority: CasePrioritySchema.default('MEDIUM'),
  title: z.string().min(5),
  description: z.string().min(15),
  complainantType: z.enum(['Student', 'Faculty', 'Parent', 'Anonymous', 'Inspection Team', 'Whistleblower', 'Official']),
  dueDays: z.number().int().positive().default(30)
});
export type CreateCaseRequest = z.infer<typeof CreateCaseRequestSchema>;

export const CaseListQuerySchema = z.object({
  search: z.string().optional(),
  bureau: z.string().optional(),
  status: z.string().optional(),
  category: z.string().optional(),
  priority: z.string().optional(),
  institutionId: z.string().optional(),
  hasConflict: z.string().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(20)
});
export type CaseListQuery = z.infer<typeof CaseListQuerySchema>;

export const CaseListResponseSchema = createApiResponseSchema(
  z.object({
    cases: z.array(CaseSchema),
    pagination: PaginationMetaSchema
  })
);
export type CaseListResponse = z.infer<typeof CaseListResponseSchema>;

export const CaseDetailResponseSchema = createApiResponseSchema(CaseSchema);
export type CaseDetailResponse = z.infer<typeof CaseDetailResponseSchema>;

export const CaseTransferRequestSchema = z.object({
  toBureau: BureauSchema,
  reason: z.string().min(5)
});
export type CaseTransferRequest = z.infer<typeof CaseTransferRequestSchema>;

export const AddActionRequestSchema = z.object({
  type: ActionTypeSchema,
  title: z.string().min(3),
  description: z.string().min(5),
  targetDocumentType: z.string().optional(),
  targetInspectionDate: z.string().optional(),
  responseDeadline: z.string().optional(),
  overrideReason: z.string().optional(),
  conflictAcknowledged: z.boolean().default(false)
});
export type AddActionRequest = z.infer<typeof AddActionRequestSchema>;
