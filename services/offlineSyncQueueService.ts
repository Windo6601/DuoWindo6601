import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProgress } from '../types';

export const OFFLINE_PROGRESS_QUEUE_KEY = 'duo_offline_progress_queue_v1';

export interface QueuedProgressState {
  uid: string | null;
  progress: UserProgress;
  queuedAt: number;
  updatedAtIso: string;
  pendingMutations: number;
  lastError?: string | null;
}

const stripUndefinedDeep = (value: unknown): unknown => {
  if (value === undefined) return undefined;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.map(stripUndefinedDeep).filter((v) => v !== undefined);
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v === undefined) continue;
    const cleaned = stripUndefinedDeep(v);
    if (cleaned !== undefined) {
      out[k] = cleaned;
    }
  }
  return out;
};

const dispatchQueueEvent = (pendingCount: number, syncedAt?: string | null) => {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent('duowindo_offline_queue_changed', {
        detail: { pendingCount, syncedAt: syncedAt || null },
      })
    );
  } catch {
    // Ignore event dispatch failure
  }
};

export const readOfflineProgressQueue = (): QueuedProgressState | null => {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(OFFLINE_PROGRESS_QUEUE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QueuedProgressState;
    if (!parsed || typeof parsed !== 'object' || !parsed.progress) return null;
    return {
      uid: parsed.uid || null,
      progress: parsed.progress,
      queuedAt: Number(parsed.queuedAt) || Date.now(),
      updatedAtIso: parsed.updatedAtIso || new Date().toISOString(),
      pendingMutations: Number(parsed.pendingMutations) || 1,
      lastError: parsed.lastError || null,
    };
  } catch {
    return null;
  }
};

export const getOfflinePendingCount = (): number => {
  const q = readOfflineProgressQueue();
  return q ? Math.max(1, q.pendingMutations || 1) : 0;
};

export const enqueueOfflineProgress = (
  progress: UserProgress,
  uid?: string | null,
  lastError?: string | null
): QueuedProgressState | null => {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const existing = readOfflineProgressQueue();
    const nextEntry: QueuedProgressState = {
      uid: uid || existing?.uid || null,
      progress,
      queuedAt: existing?.queuedAt || Date.now(),
      updatedAtIso: new Date().toISOString(),
      pendingMutations: (existing?.pendingMutations || 0) + 1,
      lastError: lastError ?? existing?.lastError ?? null,
    };
    window.localStorage.setItem(OFFLINE_PROGRESS_QUEUE_KEY, JSON.stringify(nextEntry));
    dispatchQueueEvent(nextEntry.pendingMutations);
    return nextEntry;
  } catch (err) {
    console.warn('[OfflineSyncQueue] Failed to enqueue progress:', err);
    return null;
  }
};

export const clearOfflineProgressQueue = (syncedAt?: string | null): void => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(OFFLINE_PROGRESS_QUEUE_KEY);
    dispatchQueueEvent(0, syncedAt || new Date().toISOString());
  } catch {
    // Ignore cleanup errors
  }
};

export const flushOfflineProgressQueue = async (
  uid: string
): Promise<{ flushed: boolean; syncedAt?: string; progress?: UserProgress; error?: string }> => {
  if (!uid) {
    return { flushed: false, error: 'Missing user uid' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { flushed: false, error: 'Browser offline' };
  }

  const queued = readOfflineProgressQueue();
  if (!queued) {
    return { flushed: false };
  }
  if (queued.uid && queued.uid !== uid) {
    // Only flush entries belonging to this account or anonymous local mutations
    return { flushed: false, error: 'UID mismatch' };
  }

  try {
    const syncedAt = new Date().toISOString();
    const payload = stripUndefinedDeep({
      ...queued.progress,
      id: uid,
      lastSyncedAt: syncedAt,
    }) as Record<string, unknown>;

    await setDoc(doc(db, 'users', uid), payload, { merge: true });
    clearOfflineProgressQueue(syncedAt);
    return { flushed: true, syncedAt, progress: { ...queued.progress, id: uid, lastSyncedAt: syncedAt } };
  } catch (err: any) {
    const message = err?.message || String(err);
    // Keep queue intact and record latest error cleanly
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(
          OFFLINE_PROGRESS_QUEUE_KEY,
          JSON.stringify({ ...queued, lastError: message })
        );
      } catch {
        // Ignore storage write error
      }
    }
    return { flushed: false, error: message };
  }
};
