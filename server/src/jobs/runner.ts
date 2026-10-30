import crypto from 'crypto';
import { store } from '../db/store.js';
import { computeRelationshipFeatures, generateCanonicalPairKey } from '../lib/engine.js';
import { broadcastSocketEvent } from '../lib/socket.js';
import type { Case, RelationshipPair } from '@caselink/shared';

export class JobRunner {
  private static isRunning = false;
  private static pollTimer: NodeJS.Timeout | null = null;

  static async enqueue(type: 'RELATIONSHIP_MATCH' | 'DEADLINE_ALERT' | 'STATS_REFRESH', payload: Record<string, any>) {
    const job = await store.jobs.insert({
      id: crypto.randomUUID(),
      type,
      payload,
      status: 'pending',
      attempts: 0,
      createdAt: new Date().toISOString()
    });
    return job;
  }

  static start() {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('[JobRunner] In-process background worker started (polling every 3s)...');

    this.pollTimer = setInterval(async () => {
      try {
        await this.processNextJobs();
      } catch (err) {
        console.error('[JobRunner] Polling cycle error:', err);
      }
    }, 3000);
  }

  static stop() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.isRunning = false;
  }

  private static async processNextJobs() {
    const pendingJobs = await store.jobs.find({ status: 'pending' });
    if (pendingJobs.length === 0) return;

    for (const job of pendingJobs) {
      await store.jobs.update(job.id, { status: 'running', startedAt: new Date().toISOString() });
      try {
        if (job.type === 'RELATIONSHIP_MATCH') {
          await this.executeRelationshipMatch(job.payload.caseId);
        } else if (job.type === 'DEADLINE_ALERT') {
          await this.executeDeadlineChecks();
        }

        await store.jobs.update(job.id, {
          status: 'completed',
          completedAt: new Date().toISOString()
        });
      } catch (err: any) {
        console.error(`[JobRunner] Job ${job.id} failed:`, err);
        await store.jobs.update(job.id, {
          status: 'failed',
          error: err.message,
          failedAt: new Date().toISOString(),
          attempts: (job.attempts || 0) + 1
        });
      }
    }
  }

  static async executeRelationshipMatch(caseId: string) {
    const targetCase = await store.cases.findById(caseId);
    if (!targetCase) return;

    // Retrieve candidate cases for same institution
    const candidates = await store.cases.find(
      (c: Case) => c.institutionId === targetCase.institutionId && c.id !== targetCase.id
    );

    for (const candidate of candidates) {
      const canonicalKey = generateCanonicalPairKey(targetCase.id, candidate.id);
      const existing = await store.relationships.findOne({ canonicalPairKey: canonicalKey });

      const evaluation = computeRelationshipFeatures(targetCase, candidate);

      // Only create suggestions if score >= 0.40 or shared issue
      if (evaluation.overallScore >= 0.40) {
        if (!existing) {
          const newRel: RelationshipPair = {
            id: crypto.randomUUID(),
            canonicalPairKey: canonicalKey,
            sourceCaseId: targetCase.id,
            targetCaseId: candidate.id,
            institutionId: targetCase.institutionId,
            institutionName: targetCase.institutionName,
            overallScore: evaluation.overallScore,
            status: 'SUGGESTED',
            supportingEvidence: evaluation.supportingEvidence,
            opposingEvidence: evaluation.opposingEvidence,
            features: evaluation.features,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          await store.relationships.insert(newRel);

          // Emit live event to officers
          broadcastSocketEvent('RELATIONSHIP_SUGGESTION_CREATED', {
            relationshipId: newRel.id,
            institutionName: targetCase.institutionName,
            score: evaluation.overallScore
          });
        }
      }
    }
  }

  static async executeDeadlineChecks() {
    const now = new Date();
    const activeCases = await store.cases.find((c: Case) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');

    for (const c of activeCases) {
      const due = new Date(c.dueAt);
      if (due < now && c.priority !== 'URGENT') {
        await store.cases.update(c.id, { priority: 'URGENT' });
      }
    }
  }
}
