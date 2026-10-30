import { Router, Request, Response, NextFunction } from 'express';
import { store } from '../../db/store.js';
import { verifyAuditChain } from '../../lib/hash.js';
import { authMiddleware } from '../../middleware/auth.js';

export const auditRouter = Router();

auditRouter.get('/events', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const allEvents = await store.auditEvents.find();
    // Sort descending by sequenceNumber
    const sorted = [...allEvents].sort((a, b) => b.sequenceNumber - a.sequenceNumber);

    const total = sorted.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const events = sorted.slice(startIndex, startIndex + limit);

    res.json({
      success: true,
      data: {
        events,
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

auditRouter.post('/verify', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await verifyAuditChain();

    res.json({
      success: true,
      data: {
        valid: result.valid,
        totalEvents: result.totalEvents,
        headHash: result.headHash,
        verifiedAt: new Date().toISOString(),
        firstBrokenLink: result.firstBrokenLink
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

// Demo endpoint to prove tamper detection
auditRouter.post('/tamper-test', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await store.auditEvents.find();
    if (events.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_EVENTS', message: 'No audit events to tamper with.' },
        requestId: req.id
      });
    }

    // Tamper with the earliest available event's actionSummary
    const target = events[0];
    await store.auditEvents.update(target.id, {
      actionSummary: `[TAMPERED] Unauthorized payload alteration at ${new Date().toISOString()}`
    });

    const verifyResult = await verifyAuditChain();

    res.json({
      success: true,
      data: {
        message: 'Deliberately altered audit event #1 to test cryptographic tamper detection.',
        tamperedEventId: target.id,
        verificationResult: verifyResult
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});
