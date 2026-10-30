import crypto from 'crypto';
import { store } from '../db/store.js';
import type { AuditEvent, AuditEventType } from '@caselink/shared';

export function canonicalJsonStringify(obj: any): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalJsonStringify).join(',') + ']';
  }
  const sortedKeys = Object.keys(obj).sort();
  const pairs = sortedKeys.map((key) => `${JSON.stringify(key)}:${canonicalJsonStringify(obj[key])}`);
  return '{' + pairs.join(',') + '}';
}

export function computeSha256(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf-8').digest('hex');
}

export function computeEventHash(previousHash: string, eventData: Omit<AuditEvent, 'hash'>): string {
  const canonical = canonicalJsonStringify({
    sequenceNumber: eventData.sequenceNumber,
    eventType: eventData.eventType,
    entityType: eventData.entityType,
    entityId: eventData.entityId,
    actorId: eventData.actorId,
    actorName: eventData.actorName,
    actorBureau: eventData.actorBureau,
    actorRole: eventData.actorRole,
    actionSummary: eventData.actionSummary,
    payload: eventData.payload,
    previousHash: previousHash,
    at: eventData.at
  });

  return computeSha256(previousHash + canonical);
}

export async function appendAuditEvent(params: {
  eventType: AuditEventType;
  entityType: 'CASE' | 'ACTION' | 'RELATIONSHIP' | 'TASK' | 'EVIDENCE';
  entityId: string;
  actor: {
    id: string;
    name: string;
    bureau: any;
    role: any;
  };
  actionSummary: string;
  payload: Record<string, unknown>;
}): Promise<AuditEvent> {
  const events = await store.auditEvents.find();
  const sequenceNumber = events.length + 1;
  const lastEvent = events[events.length - 1];
  const previousHash = lastEvent ? lastEvent.hash : 'GENESIS_000000000000000000000000000000000000000000000000000000000000';
  const now = new Date().toISOString();

  const eventData: Omit<AuditEvent, 'hash'> = {
    id: crypto.randomUUID(),
    sequenceNumber,
    eventType: params.eventType,
    entityType: params.entityType,
    entityId: params.entityId,
    actorId: params.actor.id,
    actorName: params.actor.name,
    actorBureau: params.actor.bureau,
    actorRole: params.actor.role,
    actionSummary: params.actionSummary,
    payload: params.payload,
    previousHash,
    at: now
  };

  const hash = computeEventHash(previousHash, eventData);
  const auditEvent: AuditEvent = { ...eventData, hash };

  await store.auditEvents.insert(auditEvent);
  return auditEvent;
}

export async function verifyAuditChain(): Promise<{
  valid: boolean;
  totalEvents: number;
  headHash: string;
  firstBrokenLink: {
    sequenceNumber: number;
    expectedHash: string;
    actualHash: string;
    eventId: string;
  } | null;
}> {
  const events = await store.auditEvents.find();
  if (events.length === 0) {
    return {
      valid: true,
      totalEvents: 0,
      headHash: 'GENESIS',
      firstBrokenLink: null
    };
  }

  let expectedPrevHash = 'GENESIS_000000000000000000000000000000000000000000000000000000000000';

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];

    if (ev.previousHash !== expectedPrevHash) {
      return {
        valid: false,
        totalEvents: events.length,
        headHash: events[events.length - 1].hash,
        firstBrokenLink: {
          sequenceNumber: ev.sequenceNumber,
          expectedHash: expectedPrevHash,
          actualHash: ev.previousHash,
          eventId: ev.id
        }
      };
    }

    const calculatedHash = computeEventHash(expectedPrevHash, ev);
    if (calculatedHash !== ev.hash) {
      return {
        valid: false,
        totalEvents: events.length,
        headHash: events[events.length - 1].hash,
        firstBrokenLink: {
          sequenceNumber: ev.sequenceNumber,
          expectedHash: calculatedHash,
          actualHash: ev.hash,
          eventId: ev.id
        }
      };
    }

    expectedPrevHash = ev.hash;
  }

  return {
    valid: true,
    totalEvents: events.length,
    headHash: events[events.length - 1].hash,
    firstBrokenLink: null
  };
}
