import { z } from 'zod';
import { BureauSchema } from './auth.js';
import { createApiResponseSchema, PaginationMetaSchema } from './common.js';

export const TaskStatusSchema = z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED']);
export type TaskStatus = z.infer<typeof TaskStatusSchema>;

export const CoordinationTaskSchema = z.object({
  id: z.string(),
  taskNumber: z.string(), // e.g. "TASK-2026-0014"
  institutionId: z.string(),
  institutionName: z.string(),
  leadBureau: BureauSchema,
  participatingBureaus: z.array(BureauSchema),
  ownerOfficerId: z.string(),
  ownerOfficerName: z.string(),
  title: z.string(),
  description: z.string(),
  relatedCaseIds: z.array(z.string()),
  relatedCaseNumbers: z.array(z.string()).default([]),
  status: TaskStatusSchema.default('PENDING'),
  dueAt: z.string(),
  dependencies: z.array(z.string()).default([]),
  completionRecord: z.object({
    completedAt: z.string(),
    completedByOfficerId: z.string(),
    completedByOfficerName: z.string(),
    outcomeSummary: z.string()
  }).optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});
export type CoordinationTask = z.infer<typeof CoordinationTaskSchema>;

export const CreateCoordinationTaskSchema = z.object({
  institutionId: z.string(),
  leadBureau: BureauSchema,
  participatingBureaus: z.array(BureauSchema),
  title: z.string().min(5),
  description: z.string().min(10),
  relatedCaseIds: z.array(z.string()).min(1),
  dueDays: z.number().int().positive().default(14),
  dependencies: z.array(z.string()).default([]).optional()
});
export type CreateCoordinationTask = z.infer<typeof CreateCoordinationTaskSchema>;

export const CoordinationTaskListResponseSchema = createApiResponseSchema(
  z.object({
    tasks: z.array(CoordinationTaskSchema),
    pagination: PaginationMetaSchema
  })
);
export type CoordinationTaskListResponse = z.infer<typeof CoordinationTaskListResponseSchema>;

export const CoordinationTaskDetailResponseSchema = createApiResponseSchema(CoordinationTaskSchema);
export type CoordinationTaskDetailResponse = z.infer<typeof CoordinationTaskDetailResponseSchema>;
