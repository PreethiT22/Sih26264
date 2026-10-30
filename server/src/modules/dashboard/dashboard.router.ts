import { Router, Request, Response, NextFunction } from 'express';
import { store } from '../../db/store.js';
import { authMiddleware, enforceScope } from '../../middleware/auth.js';
import type { Case, RelationshipPair, CoordinationTask, WorklistItem, DashboardStats } from '@caselink/shared';

export const dashboardRouter = Router();

dashboardRouter.get('/worklist', authMiddleware, enforceScope, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user!;
    const now = new Date();

    const [allCases, allRels, allTasks]: [Case[], RelationshipPair[], CoordinationTask[]] = await Promise.all([
      store.cases.find(),
      store.relationships.find({ status: 'SUGGESTED' }),
      store.coordinationTasks.find({ status: 'PENDING' })
    ]);

    const worklist: WorklistItem[] = [];

    // 1. Unreviewed Relationship Suggestions
    for (const rel of allRels) {
      const daysPending = Math.floor(
        (now.getTime() - new Date(rel.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      );

      worklist.push({
        id: `rel_${rel.id}`,
        type: 'UNREVIEWED_RELATIONSHIP',
        urgency: rel.overallScore >= 0.75 ? 'HIGH' : 'MEDIUM',
        title: `Possible Case Relationship (${Math.round(rel.overallScore * 100)}% match)`,
        subtitle: `Algorithmic match identified between 2 cases targeting ${rel.institutionName}`,
        institutionName: rel.institutionName,
        bureau: user.bureau,
        daysPending,
        targetId: rel.id,
        route: `/review?id=${rel.id}`
      });
    }

    // 2. Overdue / Urgent Cases
    for (const c of allCases) {
      if (c.status === 'RESOLVED' || c.status === 'CLOSED') continue;

      const due = new Date(c.dueAt);
      const isOverdue = due < now;
      const daysDiff = Math.abs(Math.floor((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)));

      if (isOverdue || c.priority === 'URGENT') {
        worklist.push({
          id: `case_${c.id}`,
          type: 'OVERDUE_CASE',
          urgency: 'HIGH',
          title: `Action Overdue: ${c.caseNumber}`,
          subtitle: `${c.title} — ${isOverdue ? `${daysDiff} days past due date` : 'Marked urgent'}`,
          institutionName: c.institutionName,
          bureau: c.bureau,
          daysPending: daysDiff,
          targetId: c.id,
          route: `/cases/${c.id}`
        });
      }
    }

    // 3. Pending Coordination Tasks
    for (const task of allTasks) {
      const due = new Date(task.dueAt);
      const daysDiff = Math.floor((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      worklist.push({
        id: `task_${task.id}`,
        type: 'PENDING_COORDINATION_TASK',
        urgency: daysDiff <= 3 ? 'HIGH' : 'MEDIUM',
        title: `Coordination Due: ${task.taskNumber}`,
        subtitle: `${task.title} (Lead: ${task.leadBureau})`,
        institutionName: task.institutionName,
        bureau: task.leadBureau,
        daysPending: Math.max(0, -daysDiff),
        targetId: task.id,
        route: `/tasks?id=${task.id}`
      });
    }

    // Sort by urgency: HIGH first, then daysPending descending
    const urgencyWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    worklist.sort((a, b) => {
      const uDiff = urgencyWeight[b.urgency] - urgencyWeight[a.urgency];
      if (uDiff !== 0) return uDiff;
      return b.daysPending - a.daysPending;
    });

    res.json({
      success: true,
      data: {
        items: worklist
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

dashboardRouter.get('/stats', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const now = new Date();

    const [allCases, allRels, allTasks]: [Case[], RelationshipPair[], CoordinationTask[]] = await Promise.all([
      store.cases.find(),
      store.relationships.find(),
      store.coordinationTasks.find()
    ]);

    const activeCases = allCases.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
    const urgentCases = activeCases.filter((c) => c.priority === 'URGENT');
    const overdueCases = activeCases.filter((c) => new Date(c.dueAt) < now);
    const unreviewedSuggestions = allRels.filter((r) => r.status === 'SUGGESTED');
    const activeConflicts = allCases.filter((c) => c.hasActiveConflict).length;
    const pendingTasks = allTasks.filter((t) => t.status !== 'COMPLETED');

    // Bureau breakdown
    const bureaus = ['APPROVAL', 'GRIEVANCE', 'POLICY', 'VIGILANCE', 'REGIONAL_WEST'];
    const bureauBreakdown = bureaus.map((b) => {
      const bCases = allCases.filter((c) => c.bureau === b);
      const bOpen = bCases.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
      const bOverdue = bOpen.filter((c) => new Date(c.dueAt) < now);
      return {
        bureau: b as any,
        total: bCases.length,
        open: bOpen.length,
        overdue: bOverdue.length
      };
    });

    // Aging breakdown
    let under15Days = 0;
    let days15To30 = 0;
    let days31To60 = 0;
    let over60Days = 0;

    for (const c of activeCases) {
      const ageDays = Math.floor(
        (now.getTime() - new Date(c.receivedAt).getTime()) / (1000 * 60 * 60 * 24)
      );
      if (ageDays < 15) under15Days++;
      else if (ageDays <= 30) days15To30++;
      else if (ageDays <= 60) days31To60++;
      else over60Days++;
    }

    // Category breakdown
    const catMap = new Map<string, number>();
    for (const c of allCases) {
      catMap.set(c.category, (catMap.get(c.category) || 0) + 1);
    }
    const categoryBreakdown = Array.from(catMap.entries()).map(([category, count]) => ({
      category,
      count
    }));

    const stats: DashboardStats = {
      totalActiveCases: activeCases.length,
      urgentCasesCount: urgentCases.length,
      overdueCasesCount: overdueCases.length,
      unreviewedSuggestionsCount: unreviewedSuggestions.length,
      activeConflictsCount: activeConflicts,
      coordinationTasksCount: pendingTasks.length,
      bureauBreakdown,
      agingDistribution: {
        under15Days,
        days15To30,
        days31To60,
        over60Days
      },
      categoryBreakdown
    };

    res.json({
      success: true,
      data: stats,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

dashboardRouter.get('/reports', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const allCases: Case[] = await store.cases.find();
    const reports = allCases.map((c) => ({
      caseNumber: c.caseNumber,
      institutionName: c.institutionName,
      bureau: c.bureau,
      category: c.category,
      status: c.status,
      priority: c.priority,
      receivedAt: c.receivedAt,
      dueAt: c.dueAt,
      actionsCount: c.actions?.length || 0,
      transfersCount: c.transferHistory?.length || 0
    }));

    res.json({
      success: true,
      data: { reports },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});
