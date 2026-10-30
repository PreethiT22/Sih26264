import { Router, Request, Response, NextFunction } from 'express';
import { store } from '../../db/store.js';
import { authMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { appendAuditEvent } from '../../lib/hash.js';
import type { EvidenceRecord } from '@caselink/shared';

export const evidenceRouter = Router();

evidenceRouter.get('/', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institutionId = req.query.institutionId as string;
    const documentType = req.query.documentType as string;
    const bureau = req.query.bureau as string;
    const status = req.query.status as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    let items: EvidenceRecord[] = await store.evidenceRecords.find();

    if (institutionId) {
      items = items.filter((e) => e.institutionId === institutionId);
    }

    if (documentType && documentType !== 'ALL') {
      items = items.filter((e) => e.documentType === documentType);
    }

    if (bureau && bureau !== 'ALL') {
      items = items.filter((e) => e.originatingBureau === bureau);
    }

    if (status && status !== 'ALL') {
      items = items.filter((e) => e.verificationStatus === status);
    }

    items.sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const records = items.slice(startIndex, startIndex + limit);

    res.json({
      success: true,
      data: {
        records,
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

evidenceRouter.get('/:id', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const record: EvidenceRecord | null = await store.evidenceRecords.findById(req.params.id);
    if (!record) {
      throw new AppError('Evidence document not found', 404, 'DOCUMENT_NOT_FOUND');
    }

    // Log evidence access for compliance
    await appendAuditEvent({
      eventType: 'EVIDENCE_ACCESSED',
      entityType: 'EVIDENCE',
      entityId: record.id,
      actor: req.user!,
      actionSummary: `Evidence document ${record.documentNumber} (${record.documentType}) inspected by ${req.user!.name}`,
      payload: { documentNumber: record.documentNumber, documentType: record.documentType }
    });

    res.json({
      success: true,
      data: record,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});
