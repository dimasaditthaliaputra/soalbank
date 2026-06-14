"use client";

import { useState, useEffect, useCallback } from "react";
import type { SyncQueueItem } from "@/types";
import { getAllQueueItems } from "@/lib/storage/sync-queue";

/**
 * Hook for monitoring sync queue items
 */
export function useSyncQueue() {
  const [items, setItems] = useState<SyncQueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllQueueItems();
      setItems(data.sort((a, b) => b.created_at.localeCompare(a.created_at)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const pendingCount = items.filter((i) => i.status === "pending").length;
  const errorCount = items.filter((i) => i.status === "error").length;

  return { items, loading, refetch: loadItems, pendingCount, errorCount };
}
