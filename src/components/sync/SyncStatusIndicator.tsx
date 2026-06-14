"use client";

import { useCallback } from "react";
import { RefreshCw, AlertCircle, CheckCircle, Clock, WifiOff } from "lucide-react";
import { useSyncStatus } from "@/lib/hooks/use-sync-status";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";
import { SYNC_STATUS_LABELS } from "@/lib/constants";

export function SyncStatusIndicator() {
  const isOnline = useOnlineStatus();
  const { state, pendingCount, errorCount, sync } = useSyncStatus();

  const handleSync = useCallback(() => {
    void sync();
  }, [sync]);

  // Offline
  if (!isOnline) {
    return (
      <div
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium"
        aria-live="polite"
        aria-label="Status: Offline"
      >
        <WifiOff size={14} aria-hidden="true" />
        <span className="hidden sm:block">Offline</span>
      </div>
    );
  }

  // Error state
  if (errorCount > 0) {
    return (
      <button
        onClick={handleSync}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-colors"
        aria-live="assertive"
        aria-label={`${errorCount} item gagal disinkronkan. Klik untuk retry.`}
        title={`${errorCount} item gagal disinkronkan`}
      >
        <AlertCircle size={14} aria-hidden="true" />
        <span className="hidden sm:block">{errorCount} Error</span>
      </button>
    );
  }

  // Syncing
  if (state === "syncing") {
    return (
      <div
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium"
        aria-live="polite"
        aria-label="Sedang menyinkronkan..."
      >
        <RefreshCw size={14} className="animate-spin" aria-hidden="true" />
        <span className="hidden sm:block">Sinkronisasi...</span>
      </div>
    );
  }

  // Pending
  if (pendingCount > 0) {
    return (
      <button
        onClick={handleSync}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-amber-50 text-amber-600 text-xs font-medium hover:bg-amber-100 transition-colors"
        aria-live="polite"
        aria-label={`${pendingCount} item menunggu sinkronisasi. Klik untuk sinkronkan sekarang.`}
        title={`${pendingCount} item menunggu sinkronisasi`}
      >
        <Clock size={14} aria-hidden="true" />
        <span className="hidden sm:block">{pendingCount} Pending</span>
      </button>
    );
  }

  // All synced
  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-green-50 text-green-600 text-xs font-medium"
      aria-live="polite"
      aria-label="Semua data tersinkron"
    >
      <CheckCircle size={14} aria-hidden="true" />
      <span className="hidden sm:block">Tersinkron</span>
    </div>
  );
}
