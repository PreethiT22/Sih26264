import { Router, Request, Response, NextFunction } from 'express';
import { store } from '../../db/store.js';
import { authMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { appendAuditEvent } from '../../lib/hash.js';
import { broadcastSocketEvent } from '../../lib/socket.js';
import { RelationshipReviewRequestSchema } from '@caselink/shared';
import type { RelationshipPair, Case } from '@caselink/shared';

export const relationshipsRouter = Router();

relationshipsRouter.get('/', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as string;
    const institutionId = req.query.institutionId as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    let items: RelationshipPair[] = await store.relationships.find();

    if (status && status !== 'ALL') {
      items = items.filter((r) => r.status === status);
    }

    if (institutionId) {
      items = items.filter((r) => r.institutionId === institutionId);
    }

    // Sort descending by overallScore
    items.sort((a, b) => b.overallScore - a.overallScore);

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const relationships = items.slice(startIndex, startIndex + limit);

    res.json({
      success: true,
      data: {
        relationships,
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

relationshipsRouter.get('/:id', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rel: RelationshipPair | null = await store.relationships.findById(req.params.id);
    if (!rel) {
      throw new AppError('Relationship suggestion not found', 404, 'RELATIONSHIP_NOT_FOUND');
    }

    const [caseA, caseB] = await Promise.all([
      store.cases.findById(rel.sourceCaseId),
      store.cases.findById(rel.targetCaseId)
    ]);

    res.json({
      success: true,
      data: {
        ...rel,
        sourceCase: caseA,
        targetCase: caseB
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

relationshipsRouter.post('/:id/review', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { verdict, notes } = RelationshipReviewRequestSchema.parse(req.body);
    const user = req.user!;

    const rel: RelationshipPair | null = await store.relationships.findById(req.params.id);
    if (!rel) {
      throw new AppError('Relationship suggestion not found', 404, 'RELATIONSHIP_NOT_FOUND');
    }

    const updated = await store.relationships.update(rel.id, {
      status: verdict,
      reviewedByOfficerId: user.id,
      reviewedByOfficerName: user.name,
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes
    });

    // If confirmed, link both cases together
    if (verdict === 'CONFIRMED') {
      const caseA: Case | null = await store.cases.findById(rel.sourceCaseId);
      const caseB: Case | null = await store.cases.findById(rel.targetCaseId);

      if (caseA && !caseA.linkedCaseIds?.includes(rel.targetCaseId)) {
        await store.cases.update(caseA.id, {
          linkedCaseIds: [...(caseA.linkedCaseIds || []), rel.targetCaseId]
        });
      }

      if (caseB && !caseB.linkedCaseIds?.includes(rel.sourceCaseId)) {
        await store.cases.update(caseB.id, {
          linkedCaseIds: [...(caseB.linkedCaseIds || []), rel.sourceCaseId]
        });
      }
    }

    // Append cryptographic audit record
    await appendAuditEvent({
      eventType:
        verdict === 'CONFIRMED'
          ? 'RELATIONSHIP_CONFIRMED'
          : verdict === 'REJECTED'
          ? 'RELATIONSHIP_REJECTED'
          : 'RELATIONSHIP_DEFERRED',
      entityType: 'RELATIONSHIP',
      entityId: rel.id,
      actor: user,
      actionSummary: `Relationship suggestion between ${rel.sourceCaseId} and ${rel.targetCaseId} marked as ${verdict}`,
      payload: { verdict, notes, previousStatus: rel.status }
    });

    broadcastSocketEvent('RELATIONSHIP_REVIEWED', {
      relationshipId: rel.id,
      verdict,
      reviewedBy: user.name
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
