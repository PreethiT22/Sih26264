import crypto from 'crypto';
import { Router, Request, Response, NextFunction } from 'express';
import { store } from '../../db/store.js';
import { authMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { appendAuditEvent } from '../../lib/hash.js';
import { CreateCoordinationTaskSchema } from '@caselink/shared';
import type { CoordinationTask, Case } from '@caselink/shared';

export const coordinationRouter = Router();

coordinationRouter.get('/tasks', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as string;
    const bureau = req.query.bureau as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    let items: CoordinationTask[] = await store.coordinationTasks.find();

    if (status && status !== 'ALL') {
      items = items.filter((t) => t.status === status);
    }

    if (bureau && bureau !== 'ALL') {
      items = items.filter(
        (t) => t.leadBureau === bureau || t.participatingBureaus.includes(bureau as any)
      );
    }

    items.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const tasks = items.slice(startIndex, startIndex + limit);

    res.json({
      success: true,
      data: {
        tasks,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasMore: page < totalPages
        }
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

coordinationRouter.post('/tasks', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = CreateCoordinationTaskSchema.parse(req.body);
    const user = req.user!;

    const institution = await store.institutions.findById(input.institutionId);
    if (!institution) {
      throw new AppError('Institution not found', 404, 'INSTITUTION_NOT_FOUND');
    }

    const currentCount = await store.coordinationTasks.count();
    const taskNumber = `TASK-2026-${String(currentCount + 1).padStart(4, '0')}`;
    const now = new Date();
    const dueAt = new Date(now.getTime() + input.dueDays * 24 * 60 * 60 * 1000);

    // Retrieve case numbers
    const relatedCases: Case[] = await store.cases.find(
      (c: Case) => input.relatedCaseIds.includes(c.id)
    );
    const relatedCaseNumbers = relatedCases.map((c) => c.caseNumber);

    const task: CoordinationTask = {
      id: crypto.randomUUID(),
      taskNumber,
      institutionId: institution.id,
      institutionName: institution.name,
      leadBureau: input.leadBureau,
      participatingBureaus: input.participatingBureaus,
      ownerOfficerId: user.id,
      ownerOfficerName: user.name,
      title: input.title,
      description: input.description,
      relatedCaseIds: input.relatedCaseIds,
      relatedCaseNumbers,
      status: 'PENDING',
      dueAt: dueAt.toISOString(),
      dependencies: input.dependencies,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    };

    const saved = await store.coordinationTasks.insert(task);

    // Audit event
    await appendAuditEvent({
      eventType: 'COORDINATION_TASK_CREATED',
      entityType: 'TASK',
      entityId: saved.id,
      actor: user,
      actionSummary: `Cross-Bureau Coordination Task ${saved.taskNumber} established between ${saved.leadBureau} and [${saved.participatingBureaus.join(', ')}]`,
      payload: {
        taskNumber: saved.taskNumber,
        title: saved.title,
        relatedCases: saved.relatedCaseNumbers
      }
    });

    res.status(201).json({
      success: true,
      data: saved,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

coordinationRouter.patch('/tasks/:id/status', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, outcomeSummary } = req.body;
    const user = req.user!;

    const task: CoordinationTask | null = await store.coordinationTasks.findById(req.params.id);
    if (!task) {
      throw new AppError('Coordination task not found', 404, 'TASK_NOT_FOUND');
    }

    const updates: Partial<CoordinationTask> = { status };
    if (status === 'COMPLETED') {
      updates.completionRecord = {
        completedAt: new Date().toISOString(),
        completedByOfficerId: user.id,
        completedByOfficerName: user.name,
        outcomeSummary: outcomeSummary || 'Joint action resolved and recorded.'
      };
    }

    const updated = await store.coordinationTasks.update(task.id, updates);

    await appendAuditEvent({
      eventType: 'ACTION_RECORDED',
      entityType: 'TASK',
      entityId: task.id,
      actor: user,
      actionSummary: `Coordination Task ${task.taskNumber} updated to ${status}`,
      payload: { previousStatus: task.status, newStatus: status, outcomeSummary }
    });

    res.json({
      success: true,
      data: updated,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});
