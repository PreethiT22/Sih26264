import { Router, Request, Response, NextFunction } from 'express';
import { store } from '../../db/store.js';
import { authMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { normaliseInstitutionName, getBlockingKey } from '../../lib/normalise.js';
import { compositeNameScore } from '../../lib/similarity.js';
import type { Institution, Case } from '@caselink/shared';

export const institutionsRouter = Router();

institutionsRouter.get('/', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search = ((req.query.search as string) || '').toLowerCase().trim();
    const region = req.query.region as string;
    const status = req.query.status as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    let items = await store.institutions.find();

    if (search) {
      items = items.filter(
        (inst: Institution) =>
          inst.name.toLowerCase().includes(search) ||
          (inst.aicteId && inst.aicteId.toLowerCase().includes(search)) ||
          inst.city.toLowerCase().includes(search) ||
          inst.aliases.some((a) => a.toLowerCase().includes(search))
      );
    }

    if (region && region !== 'ALL') {
      items = items.filter((inst: Institution) => inst.region === region);
    }

    if (status && status !== 'ALL') {
      items = items.filter((inst: Institution) => inst.status === status);
    }

    // Refresh active case count for each institution
    const allCases = await store.cases.find();
    for (const inst of items) {
      inst.activeCaseCount = allCases.filter(
        (c: Case) => c.institutionId === inst.id && c.status !== 'RESOLVED' && c.status !== 'CLOSED'
      ).length;
    }

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const institutions = items.slice(startIndex, startIndex + limit);

    res.json({
      success: true,
      data: {
        institutions,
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

institutionsRouter.get('/:id', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await store.institutions.findById(req.params.id);
    if (!institution) {
      throw new AppError('Institution not found', 404, 'INSTITUTION_NOT_FOUND');
    }

    const cases = await store.cases.find({ institutionId: institution.id });
    const activeCases = cases.filter((c: Case) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
    institution.activeCaseCount = activeCases.length;

    res.json({
      success: true,
      data: institution,
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

institutionsRouter.get('/:id/timeline', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await store.institutions.findById(req.params.id);
    if (!institution) {
      throw new AppError('Institution not found', 404, 'INSTITUTION_NOT_FOUND');
    }

    const cases: Case[] = await store.cases.find({ institutionId: institution.id });

    // Aggregate all complaint filings and actions into one chronological stream
    const timelineEvents: Array<{
      id: string;
      date: string;
      caseId: string;
      caseNumber: string;
      bureau: string;
      category: string;
      eventType: 'CASE_RECEIVED' | 'ACTION_TAKEN';
      title: string;
      description: string;
      officer: string;
      severityMark?: string;
    }> = [];

    for (const c of cases) {
      // Case filing event
      timelineEvents.push({
        id: `case_${c.id}`,
        date: c.receivedAt,
        caseId: c.id,
        caseNumber: c.caseNumber,
        bureau: c.bureau,
        category: c.category,
        eventType: 'CASE_RECEIVED',
        title: `Complaint Registered: ${c.title}`,
        description: c.description,
        officer: c.assignedOfficerName,
        severityMark: c.priority === 'URGENT' || c.priority === 'HIGH' ? 'HIGH' : 'NORMAL'
      });

      // Actions on this case
      for (const action of c.actions || []) {
        timelineEvents.push({
          id: action.id,
          date: action.at,
          caseId: c.id,
          caseNumber: c.caseNumber,
          bureau: action.bureau,
          category: c.category,
          eventType: 'ACTION_TAKEN',
          title: action.title,
          description: action.description,
          officer: action.issuedByOfficerName,
          severityMark: action.type.includes('PENALTY') || action.type.includes('NOTICE') ? 'HIGH' : 'NORMAL'
        });
      }
    }

    // Sort strictly chronological descending
    timelineEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    res.json({
      success: true,
      data: {
        institutionId: institution.id,
        institutionName: institution.name,
        timeline: timelineEvents
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

institutionsRouter.post('/resolve', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { rawName, aicteId, state, city } = req.body;

    const allInstitutions: Institution[] = await store.institutions.find();

    // 1. Exact official AICTE ID match
    if (aicteId) {
      const exact = allInstitutions.find((i) => i.aicteId === aicteId.trim());
      if (exact) {
        return res.json({
          success: true,
          data: {
            query: aicteId,
            outcome: 'CONFIDENT',
            candidates: [
              {
                institutionId: exact.id,
                name: exact.name,
                aicteId: exact.aicteId,
                score: 1.0,
                confidence: 'CONFIDENT',
                evidence: ['Authoritative AICTE Identifier match (1-to-1 exact match)'],
                matchType: 'EXACT_ID'
              }
            ]
          },
          requestId: req.id
        });
      }
    }

    if (!rawName) {
      throw new AppError('Either rawName or aicteId is required for identity resolution', 400);
    }

    // 2. Normalisation and blocking key filtering
    const normInput = normaliseInstitutionName(rawName);
    const candidateMatches: Array<{
      institutionId: string;
      name: string;
      aicteId?: string;
      score: number;
      confidence: 'CONFIDENT' | 'NEEDS_REVIEW' | 'UNRESOLVED';
      evidence: string[];
      matchType: 'FUZZY_NAME_ADDRESS' | 'ALIAS_MATCH';
    }> = [];

    for (const inst of allInstitutions) {
      // Check alias match
      const aliasMatch = inst.aliases.find(
        (a) => normaliseInstitutionName(a) === normInput
      );
      if (aliasMatch) {
        candidateMatches.push({
          institutionId: inst.id,
          name: inst.name,
          aicteId: inst.aicteId,
          score: 0.95,
          confidence: 'CONFIDENT',
          evidence: [`Known canonical alias match: "${aliasMatch}"`],
          matchType: 'ALIAS_MATCH'
        });
        continue;
      }

      // Compute fuzzy composite score
      const normInst = normaliseInstitutionName(inst.name);
      const nameScore = compositeNameScore(normInput, normInst);

      // Address / state booster
      let addressBooster = 0.0;
      if (state && inst.state.toLowerCase() === state.toLowerCase()) {
        addressBooster += 0.05;
      }
      if (city && inst.city.toLowerCase() === city.toLowerCase()) {
        addressBooster += 0.05;
      }

      const totalScore = Math.min(1.0, Math.round((nameScore + addressBooster) * 100) / 100);

      if (totalScore >= 0.50) {
        const confidence =
          totalScore >= 0.82 ? 'CONFIDENT' : totalScore >= 0.60 ? 'NEEDS_REVIEW' : 'UNRESOLVED';

        candidateMatches.push({
          institutionId: inst.id,
          name: inst.name,
          aicteId: inst.aicteId,
          score: totalScore,
          confidence,
          evidence: [
            `Composite name score: ${Math.round(nameScore * 100)}%`,
            addressBooster > 0 ? `Geographic location match (${inst.city}, ${inst.state})` : 'Name-only lexical signal'
          ],
          matchType: 'FUZZY_NAME_ADDRESS'
        });
      }
    }

    candidateMatches.sort((a, b) => b.score - a.score);

    const topCandidate = candidateMatches[0];
    const outcome = topCandidate ? topCandidate.confidence : 'UNRESOLVED';

    res.json({
      success: true,
      data: {
        query: rawName,
        outcome,
        candidates: candidateMatches.slice(0, 5)
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});
