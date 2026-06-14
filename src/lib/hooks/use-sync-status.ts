"use client";

import { useState, useEffect, useCallback } from "react";
import { getPendingCount, getErrorCount, retryAllErrors } from "@/lib/storage/sync-queue";
import { processSyncQueue } from "@/lib/services/sync.service";
import { useOnlineStatus } from "./use-online-status";
import { SYNC_INTERVAL_MS } from "@/lib/constants";

export type SyncState = "idle" | "syncing" | "error";

export interface SyncStatus {
  state: SyncState;
  pendingCount: number;
  errorCount: number;
  lastSyncAt: Date | null;
  sync: () => Promise<void>;
  retryErrors: () => Promise<void>;
}

/**
 * Hook for managing global sync status and triggering sync
 */
export function useSyncStatus(): SyncStatus {
  const isOnline = useOnlineStatus();
  const [state, setState] = useState<SyncState>("idle");
  const [pendingCount, setPendingCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null);

  const refreshCounts = useCallback(async () => {
    const [pending, errors] = await Promise.all([getPendingCount(), getErrorCount()]);
    setPendingCount(pending);
    setErrorCount(errors);
  }, []);

  const sync = useCallback(async () => {
    if (!isOnline || state === "syncing") return;
    setState("syncing");
    try {
      await processSyncQueue();
      setLastSyncAt(new Date());
      await refreshCounts();
      setState("idle");
    } catch {
      setState("error");
      await refreshCounts();
    }
  }, [isOnline, state, refreshCounts]);

  const retryErrors = useCallback(async () => {
    await retryAllErrors();
    await refreshCounts();
    await sync();
  }, [sync, refreshCounts]);

  // Sync when coming online
  useEffect(() => {
    if (isOnline) {
      void sync();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  // Periodic sync interval
  useEffect(() => {
    refreshCounts();
    const interval = setInterval(() => {
      refreshCounts();
      if (isOnline) void sync();
    }, SYNC_INTERVAL_MS);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  return { state, pendingCount, errorCount, lastSyncAt, sync, retryErrors };
}
