import crypto from 'crypto';
import { Router, Request, Response, NextFunction } from 'express';
import { store } from '../../db/store.js';
import { authMiddleware, enforceScope } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { appendAuditEvent } from '../../lib/hash.js';
import { evaluateActionConflicts } from '../../lib/matrix.js';
import { LockManager } from '../../lib/lock.js';
import { JobRunner } from '../../jobs/runner.js';
import {
  CreateCaseRequestSchema,
  CaseTransferRequestSchema,
  AddActionRequestSchema,
  ActionPreviewRequestSchema
} from '@caselink/shared';
import type { Case, CaseAction } from '@caselink/shared';

export const casesRouter = Router();

casesRouter.get('/', authMiddleware, enforceScope, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search = ((req.query.search as string) || '').toLowerCase().trim();
    const bureau = req.query.bureau as string;
    const status = req.query.status as string;
    const category = req.query.category as string;
    const priority = req.query.priority as string;
    const institutionId = req.query.institutionId as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    let items = await store.cases.find();

    if (search) {
      items = items.filter(
        (c: Case) =>
          c.caseNumber.toLowerCase().includes(search) ||
          c.title.toLowerCase().includes(search) ||
          c.institutionName.toLowerCase().includes(search) ||
          c.description.toLowerCase().includes(search)
      );
    }

    if (bureau && bureau !== 'ALL') {
      items = items.filter((c: Case) => c.bureau === bureau);
    }

    if (status && status !== 'ALL') {
      items = items.filter((c: Case) => c.status === status);
    }

    if (category && category !== 'ALL') {
      items = items.filter((c: Case) => c.category === category);
    }

    if (priority && priority !== 'ALL') {
      items = items.filter((c: Case) => c.priority === priority);
    }

    if (institutionId) {
      items = items.filter((c: Case) => c.institutionId === institutionId);
    }

    // Sort descending by receivedAt
    items.sort((a: Case, b: Case) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const cases = items.slice(startIndex, startIndex + limit);

    res.json({
      success: true,
      data: {
        cases,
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

casesRouter.get('/:id', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const targetCase: Case | null = await store.cases.findById(req.params.id);
    if (!targetCase) {
      throw new AppError('Case not found', 404, 'CASE_NOT_FOUND');
    }

    res.json({
      success: true,
      data: targetCase,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

casesRouter.post('/', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = CreateCaseRequestSchema.parse(req.body);
    const user = req.user!;

    const institution = await store.institutions.findById(input.institutionId);
    if (!institution) {
      throw new AppError('Target institution not found', 404, 'INSTITUTION_NOT_FOUND');
    }

    const currentCount = await store.cases.count();
    const caseNumber = `CASE-2026-${String(currentCount + 1).padStart(4, '0')}`;
    const now = new Date();
    const dueAt = new Date(now.getTime() + input.dueDays * 24 * 60 * 60 * 1000);

    const newCase: Case = {
      id: crypto.randomUUID(),
      caseNumber,
      institutionId: institution.id,
      institutionName: institution.name,
      institutionAicteId: institution.aicteId,
      bureau: user.bureau,
      assignedOfficerId: user.id,
      assignedOfficerName: user.name,
      category: input.category,
      issueTags: input.issueTags,
      priority: input.priority,
      status: 'NEW',
      title: input.title,
      description: input.description,
      complainantType: input.complainantType,
      receivedAt: now.toISOString(),
      dueAt: dueAt.toISOString(),
      transferHistory: [],
      actions: [],
      linkedCaseIds: [],
      hasActiveConflict: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    };

    const saved = await store.cases.insert(newCase);

    // Cryptographic audit event
    await appendAuditEvent({
      eventType: 'CASE_CREATED',
      entityType: 'CASE',
      entityId: saved.id,
      actor: user,
      actionSummary: `Complaint case ${saved.caseNumber} created for ${institution.name} under ${saved.category}`,
      payload: { caseNumber: saved.caseNumber, category: saved.category, bureau: saved.bureau }
    });

    // Enqueue relationship matching background job
    await JobRunner.enqueue('RELATIONSHIP_MATCH', { caseId: saved.id });

    res.status(201).json({
      success: true,
      data: saved,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

casesRouter.patch('/:id/status', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const targetCase: Case | null = await store.cases.findById(req.params.id);
    if (!targetCase) {
      throw new AppError('Case not found', 404, 'CASE_NOT_FOUND');
    }

    const updated = await store.cases.update(targetCase.id, { status });

    await appendAuditEvent({
      eventType: 'ACTION_RECORDED',
      entityType: 'CASE',
      entityId: targetCase.id,
      actor: req.user!,
      actionSummary: `Status of ${targetCase.caseNumber} updated from ${targetCase.status} to ${status}`,
      payload: { previousStatus: targetCase.status, newStatus: status }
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

casesRouter.post('/:id/transfer', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { toBureau, reason } = CaseTransferRequestSchema.parse(req.body);
    const user = req.user!;

    const targetCase: Case | null = await store.cases.findById(req.params.id);
    if (!targetCase) {
      throw new AppError('Case not found', 404, 'CASE_NOT_FOUND');
    }

    const transferEntry = {
      fromBureau: targetCase.bureau,
      toBureau,
      transferredAt: new Date().toISOString(),
      transferredBy: user.name,
      reason
    };

    const updatedTransferHistory = [...(targetCase.transferHistory || []), transferEntry];

    const updated = await store.cases.update(targetCase.id, {
      bureau: toBureau,
      status: 'TRANSFERRED',
      transferHistory: updatedTransferHistory
    });

    await appendAuditEvent({
      eventType: 'CASE_TRANSFERRED',
      entityType: 'CASE',
      entityId: targetCase.id,
      actor: user,
      actionSummary: `Transferred ${targetCase.caseNumber} from ${targetCase.bureau} to ${toBureau}. Reason: ${reason}`,
      payload: transferEntry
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

// PRE-ACTION CONFLICT CHECK PREVIEW
casesRouter.post('/:id/actions/preview', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const proposal = ActionPreviewRequestSchema.parse(req.body);
    const user = req.user!;

    const targetCase: Case | null = await store.cases.findById(req.params.id);
    if (!targetCase) {
      throw new AppError('Case not found', 404, 'CASE_NOT_FOUND');
    }

    // Check concurrency lock
    const lockKey = `action_lock_inst_${targetCase.institutionId}_case_${targetCase.id}`;
    const lockCheck = await LockManager.check(lockKey, user.id);

    // Acquire lock for this officer while reviewing
    if (!lockCheck.isLockedByOther) {
      await LockManager.acquire(lockKey, user);
    }

    // Fetch related cases for this institution
    const relatedCases: Case[] = await store.cases.find(
      (c: Case) => c.institutionId === targetCase.institutionId && c.id !== targetCase.id
    );

    // Aggregate recent actions from related cases
    const recentActions: CaseAction[] = [];
    for (const rc of relatedCases) {
      for (const act of rc.actions || []) {
        recentActions.push(act);
      }
    }

    // Evaluate compatibility matrix
    const evaluation = evaluateActionConflicts(targetCase, proposal, relatedCases, recentActions);

    res.json({
      success: true,
      data: {
        hasConflict: evaluation.hasConflict,
        highestSeverity: evaluation.highestSeverity,
        conflicts: evaluation.conflicts,
        isLockedByOtherOfficer: lockCheck.isLockedByOther,
        lockedBy: lockCheck.lock
          ? {
              officerId: lockCheck.lock.officerId,
              officerName: lockCheck.lock.officerName,
              bureau: lockCheck.lock.bureau as any,
              lockedAt: lockCheck.lock.createdAt
            }
          : undefined,
        availableOptions: ['COORDINATE', 'REVIEW_EXISTING', 'PROCEED_OVERRIDE', 'DEFER']
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

// COMMIT ACTION
casesRouter.post('/:id/actions', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = AddActionRequestSchema.parse(req.body);
    const user = req.user!;

    const targetCase: Case | null = await store.cases.findById(req.params.id);
    if (!targetCase) {
      throw new AppError('Case not found', 404, 'CASE_NOT_FOUND');
    }

    const newAction: CaseAction = {
      id: crypto.randomUUID(),
      caseId: targetCase.id,
      institutionId: targetCase.institutionId,
      type: input.type,
      title: input.title,
      description: input.description,
      bureau: user.bureau,
      issuedByOfficerId: user.id,
      issuedByOfficerName: user.name,
      targetDocumentType: input.targetDocumentType,
      targetInspectionDate: input.targetInspectionDate,
      responseDeadline: input.responseDeadline,
      evidenceIds: [],
      overrideReason: input.overrideReason,
      conflictAcknowledged: input.conflictAcknowledged,
      at: new Date().toISOString()
    };

    const updatedActions = [...(targetCase.actions || []), newAction];
    const updated = await store.cases.update(targetCase.id, { actions: updatedActions });

    // Release lock
    const lockKey = `action_lock_inst_${targetCase.institutionId}_case_${targetCase.id}`;
    await LockManager.release(lockKey, user.id);

    // Audit log
    await appendAuditEvent({
      eventType: input.overrideReason ? 'CONFLICT_OVERRIDDEN' : 'ACTION_RECORDED',
      entityType: 'ACTION',
      entityId: newAction.id,
      actor: user,
      actionSummary: `${newAction.type} recorded on ${targetCase.caseNumber}${
        input.overrideReason ? ` with override justification: "${input.overrideReason}"` : ''
      }`,
      payload: {
        actionTitle: newAction.title,
        actionType: newAction.type,
        overrideReason: input.overrideReason,
        conflictAcknowledged: input.conflictAcknowledged
      }
    });

    res.status(201).json({
      success: true,
      data: updated,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});
