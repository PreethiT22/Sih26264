import { store } from '../db/store.js';

export interface ActionLock {
  id: string;
  scopeKey: string; // e.g. "institution:INST-01_case:CASE-01"
  officerId: string;
  officerName: string;
  bureau: string;
  expiresAt: number; // epoch ms
  createdAt: string;
}

export class LockManager {
  private static TTL_MS = 60 * 1000; // 60 seconds

  static async acquire(
    scopeKey: string,
    officer: { id: string; name: string; bureau: string }
  ): Promise<{ acquired: boolean; currentLock?: ActionLock }> {
    const now = Date.now();
    const existing = await store.actionLocks.findOne({ scopeKey });

    if (existing) {
      if (existing.expiresAt > now && existing.officerId !== officer.id) {
        return { acquired: false, currentLock: existing };
      }
      // Expired or held by same officer -> refresh
      const refreshed = await store.actionLocks.update(existing.id, {
        officerId: officer.id,
        officerName: officer.name,
        bureau: officer.bureau,
        expiresAt: now + LockManager.TTL_MS
      });
      return { acquired: true, currentLock: refreshed || undefined };
    }

    const created = await store.actionLocks.insert({
      scopeKey,
      officerId: officer.id,
      officerName: officer.name,
      bureau: officer.bureau,
      expiresAt: now + LockManager.TTL_MS
    });

    return { acquired: true, currentLock: created };
  }

  static async check(
    scopeKey: string,
    officerId: string
  ): Promise<{ isLockedByOther: boolean; lock?: ActionLock }> {
    const now = Date.now();
    const lock = await store.actionLocks.findOne({ scopeKey });
    if (!lock || lock.expiresAt <= now) {
      return { isLockedByOther: false };
    }
    if (lock.officerId === officerId) {
      return { isLockedByOther: false, lock };
    }
    return { isLockedByOther: true, lock };
  }

  static async release(scopeKey: string, officerId: string): Promise<boolean> {
    const lock = await store.actionLocks.findOne({ scopeKey });
    if (lock && (lock.officerId === officerId || lock.expiresAt <= Date.now())) {
      await store.actionLocks.delete(lock.id);
      return true;
    }
    return false;
  }
}
