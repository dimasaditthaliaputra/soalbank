/**
 * Sync Service — offline-first sync queue processor
 * Processes pending items, handles conflicts, exponential backoff
 */
import type { SyncQueueItem, MataKuliah, Question, EntityType } from "@/types";
import {
  getPendingQueueItems,
  updateQueueItemStatus,
  removeQueueItem,
} from "@/lib/storage/sync-queue";
import { localUpsertMataKuliah, localUpsertQuestion } from "@/lib/storage/local-db";
import { SyncError } from "@/lib/utils/errors";
import { MAX_RETRY_ATTEMPTS, SYNC_RETRY_DELAYS_MS } from "@/lib/constants";
import { sleep } from "@/lib/utils/helpers";

export interface SyncSummary {
  processed: number;
  succeeded: number;
  failed: number;
  errors: Array<{ id: string; error: string }>;
}

/**
 * Process all pending items in the sync queue
 * Calls the /api/sync endpoint for batch processing
 */
export async function processSyncQueue(): Promise<SyncSummary> {
  const pending = await getPendingQueueItems();
  if (pending.length === 0) {
    return { processed: 0, succeeded: 0, failed: 0, errors: [] };
  }

  const summary: SyncSummary = {
    processed: pending.length,
    succeeded: 0,
    failed: 0,
    errors: [],
  };

  // Process each item individually with retry tracking
  for (const item of pending) {
    if (item.retry_count >= MAX_RETRY_ATTEMPTS) {
      await updateQueueItemStatus(item.id, "error", "Maksimum retry tercapai");
      summary.failed++;
      summary.errors.push({ id: item.id, error: "Maksimum retry tercapai" });
      continue;
    }

    try {
      await syncItem(item);
      await removeQueueItem(item.id);
      summary.succeeded++;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Unknown error";
      const nextRetry = item.retry_count + 1;

      if (nextRetry >= MAX_RETRY_ATTEMPTS) {
        await updateQueueItemStatus(item.id, "error", errorMsg);
      } else {
        // Re-enqueue with incremented retry count
        await updateQueueItemStatus(item.id, "pending", errorMsg);
        // Apply backoff delay
        const delay = SYNC_RETRY_DELAYS_MS[Math.min(nextRetry, SYNC_RETRY_DELAYS_MS.length - 1)];
        await sleep(delay);
      }

      summary.failed++;
      summary.errors.push({ id: item.id, error: errorMsg });
    }
  }

  return summary;
}

/**
 * Sync a single queue item to Supabase via API
 */
async function syncItem(item: SyncQueueItem): Promise<void> {
  const res = await fetch("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [item],
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { error?: { message?: string } };
    throw new SyncError(
      body.error?.message ?? `HTTP ${res.status}`,
      item.payload.id ?? "",
      item.entity_type
    );
  }
}

/**
 * Save a new item locally first, then enqueue for sync
 * This is the offline-first write path
 */
export async function saveLocalAndEnqueue(
  entityType: EntityType,
  operation: "create" | "update",
  payload: MataKuliah | Question
): Promise<void> {
  // 1. Save to local first
  if (entityType === "mata_kuliah") {
    await localUpsertMataKuliah(payload as MataKuliah);
  } else {
    await localUpsertQuestion(payload as Question);
  }

  // 2. Enqueue for sync
  const { enqueueSyncItem } = await import("@/lib/storage/sync-queue");
  await enqueueSyncItem(entityType, operation, payload);
}
