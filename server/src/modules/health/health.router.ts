import { Router, Request, Response } from 'express';
import { store } from '../../db/store.js';

export const healthRouter = Router();

healthRouter.get('/', async (req: Request, res: Response) => {
  try {
    const counts = await store.getCounts();
    const jobStats = await store.getJobStats();

    const data = {
      status: 'ok' as const,
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      database: {
        status: 'connected' as const,
        type: 'embedded-json-store',
        collections: counts,
        storagePath: store.getDataDir()
      },
      jobs: jobStats
    };

    res.json({
      success: true,
      data,
      requestId: req.id
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: {
        code: 'HEALTH_CHECK_FAILED',
        message: err.message || 'Health check failed'
      },
      requestId: req.id
    });
  }
});
