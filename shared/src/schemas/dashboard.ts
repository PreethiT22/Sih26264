import { z } from 'zod';
import { BureauSchema } from './auth.js';
import { createApiResponseSchema } from './common.js';

export const WorklistItemTypeSchema = z.enum([
  'CONFLICT_ALERT',
  'UNREVIEWED_RELATIONSHIP',
  'OVERDUE_CASE',
  'PENDING_COORDINATION_TASK'
]);
export type WorklistItemType = z.infer<typeof WorklistItemTypeSchema>;

export const WorklistItemSchema = z.object({
  id: z.string(),
  type: WorklistItemTypeSchema,
  urgency: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  title: z.string(),
  subtitle: z.string(),
  institutionName: z.string(),
  bureau: BureauSchema,
  daysPending: z.number(),
  targetId: z.string(),
  route: stringPathSchema()
});
export type WorklistItem = z.infer<typeof WorklistItemSchema>;

function stringPathSchema() {
  return z.string();
}

export const DashboardStatsSchema = z.object({
  totalActiveCases: z.number(),
  urgentCasesCount: z.number(),
  overdueCasesCount: z.number(),
  unreviewedSuggestionsCount: z.number(),
  activeConflictsCount: z.number(),
  coordinationTasksCount: z.number(),
  bureauBreakdown: z.array(
    z.object({
      bureau: BureauSchema,
      total: z.number(),
      open: z.number(),
      overdue: z.number()
    })
  ),
  agingDistribution: z.object({
    under15Days: z.number(),
    days15To30: z.number(),
    days31To60: z.number(),
    over60Days: z.number()
  }),
  categoryBreakdown: z.array(
    z.object({
      category: z.string(),
      count: z.number()
    })
  )
});
export type DashboardStats = z.infer<typeof DashboardStatsSchema>;

export const DashboardWorklistResponseSchema = createApiResponseSchema(
  z.object({
    items: z.array(WorklistItemSchema)
  })
);
export type DashboardWorklistResponse = z.infer<typeof DashboardWorklistResponseSchema>;

export const DashboardStatsResponseSchema = createApiResponseSchema(DashboardStatsSchema);
export type DashboardStatsResponse = z.infer<typeof DashboardStatsResponseSchema>;
