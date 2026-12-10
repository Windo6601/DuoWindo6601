import React, { useEffect, useState, useCallback } from 'react';
import {
  getSharedServerOnline,
  isAppOnlineNow,
  setAppOnlineState,
  setSharedServerOnline,
  subscribeOnlineStatus,
} from '../services/networkState';

export { isAppOnlineNow, setAppOnlineState };

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() => isAppOnlineNow());

  useEffect(() => {
    const unsubscribe = subscribeOnlineStatus((next: boolean) => {
      setIsOnline(next);
    });

    const handleBrowserOnline = () => {
      setAppOnlineState(true, false);
      setIsOnline(true);
    };
    const handleBrowserOffline = () => {
      setAppOnlineState(false, false);
      setIsOnline(false);
    };
    const handleCustomOnline = () => {
      setSharedServerOnline(typeof navigator === 'undefined' ? true : navigator.onLine);
      setIsOnline(isAppOnlineNow());
    };
    const handleCustomOffline = () => {
      setSharedServerOnline(false);
      setIsOnline(false);
    };

    window.addEventListener('online', handleBrowserOnline);
    window.addEventListener('offline', handleBrowserOffline);
    window.addEventListener('duowindo_network_online', handleCustomOnline);
    window.addEventListener('duowindo_network_offline', handleCustomOffline);

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleBrowserOnline);
      window.removeEventListener('offline', handleBrowserOffline);
      window.removeEventListener('duowindo_network_online', handleCustomOnline);
      window.removeEventListener('duowindo_network_offline', handleCustomOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC<{ isRu?: boolean }> = ({ isRu = true }) => {
  const browserOnline = useOnlineStatus();
  const [checking, setChecking] = useState(false);
  const [manualOnline, setManualOnline] = useState<boolean>(() => isAppOnlineNow());
  const consecutiveFailuresRef = React.useRef<number>(0);

  const verifyServerConnectivity = useCallback(async (timeoutMs: number = 5000): Promise<boolean> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return false;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`/api/server-info?t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => null);
      return Boolean(data?.ok !== false);
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }, []);

  const runConnectivityCheck = useCallback(async (isCancelled?: () => boolean) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      consecutiveFailuresRef.current = 3;
      setManualOnline(false);
      setAppOnlineState(false, true);
      return;
    }
    const ok = await verifyServerConnectivity(5000);
    if (isCancelled?.()) return;
    if (ok) {
      consecutiveFailuresRef.current = 0;
      setManualOnline(true);
      if (!getSharedServerOnline()) {
        setAppOnlineState(true, true);
      }
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      consecutiveFailuresRef.current = 3;
      setManualOnline(false);
      setAppOnlineState(false, true);
      return;
    }
    // Keep online mode uninterrupted when navigator.onLine is true
    consecutiveFailuresRef.current = 0;
    setManualOnline(true);
  }, [verifyServerConnectivity]);

  useEffect(() => {
    if (!browserOnline) {
      consecutiveFailuresRef.current = 3;
      setManualOnline(false);
      return;
    }
    let cancelled = false;
    consecutiveFailuresRef.current = 0;
    setManualOnline(true);
    void runConnectivityCheck(() => cancelled);

    const onFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void runConnectivityCheck(() => cancelled);
    };

    const interval = setInterval(() => {
      void runConnectivityCheck(() => cancelled);
    }, 15000);

    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [browserOnline, runConnectivityCheck]);

  useEffect(() => {
    const handleNetworkOffline = () => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        return;
      }
      setSharedServerOnline(false);
      setManualOnline(false);
    };
    const handleNetworkOnline = () => {
      if (typeof navigator === 'undefined' || navigator.onLine) {
        consecutiveFailuresRef.current = 0;
        setSharedServerOnline(true);
        setManualOnline(true);
      }
    };
    window.addEventListener('duowindo_network_offline', handleNetworkOffline);
    window.addEventListener('duowindo_network_online', handleNetworkOnline);
    return () => {
      window.removeEventListener('duowindo_network_offline', handleNetworkOffline);
      window.removeEventListener('duowindo_network_online', handleNetworkOnline);
    };
  }, []);

  const [dismissed, setDismissed] = useState(false);

  const handleRetryConnection = useCallback(async () => {
    setChecking(true);
    try {
      const ok = await verifyServerConnectivity(5000);
      if (ok) {
        consecutiveFailuresRef.current = 0;
      }
      setManualOnline(ok);
      setAppOnlineState(ok, true);
      if (ok) {
        setDismissed(false);
      }
    } finally {
      setChecking(false);
    }
  }, [verifyServerConnectivity]);

  const isOffline =
    (typeof navigator !== 'undefined' && !navigator.onLine) ||
    (!browserOnline && (typeof navigator === 'undefined' || !navigator.onLine));

  useEffect(() => {
    if (!isOffline) {
      setDismissed(false);
    }
  }, [isOffline]);

  if (!isOffline) return null;

  if (dismissed) {
    return (
      <button
        type="button"
        onClick={() => setDismissed(false)}
        className="fixed bottom-4 left-4 z-[90] px-3.5 py-2 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-amber-500/50 text-amber-200 text-xs font-bold shadow-xl flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap shrink-0"
        title={isRu ? 'Показать статус офлайн-режима' : 'Show offline mode details'}
      >
        <span>📡</span>
        <span>{isRu ? 'Офлайн-режим' : 'Offline Mode'}</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:right-auto z-[90] max-w-md bg-slate-900/95 backdrop-blur-md border border-amber-500/50 rounded-2xl p-4 shadow-2xl text-white">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-black uppercase tracking-wider text-amber-300">
            {isRu ? '📡 Офлайн-режим (Без интернета)' : '📡 Offline Mode (No Internet)'}
          </p>
          <p className="text-xs text-slate-200 font-medium leading-relaxed">
            {isRu
              ? 'Уроки, офлайн-голос, тренажёры и скачанный офлайн-переводчик работают локально. Однако часть онлайн-функций ИИ и облачной синхронизации может быть недоступна без интернета.'
              : 'Lessons, offline voice, practice, and downloaded offline translator work locally. Some online AI and cloud sync features may be unavailable without internet.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-slate-400 hover:text-white text-xs font-bold p-1 rounded-lg cursor-pointer shrink-0"
          aria-label={isRu ? 'Свернуть' : 'Minimize'}
        >
          ✕
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] font-bold text-emerald-300">
          {isRu ? 'Локальный режим активен' : 'Local mode active'}
        </span>
        <button
          type="button"
          onClick={() => void handleRetryConnection()}
          disabled={checking}
          className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          {checking
            ? (isRu ? 'Проверка...' : 'Checking...')
            : (isRu ? 'Проверить сеть' : 'Check Network')}
        </button>
      </div>
    </div>
  );
};
