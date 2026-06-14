/**
 * Sync Queue management for offline-first operations
 * All offline writes are queued here and processed when online
 */
import { getDB } from "./local-db";
import type { SyncQueueItem, EntityType, OperationType, MataKuliah, Question } from "@/types";
import { IDB_STORE_SYNC_QUEUE } from "@/lib/constants";
import { generateId } from "@/lib/utils/helpers";

/**
 * Add an item to the sync queue
 */
export async function enqueueSyncItem(
  entityType: EntityType,
  operation: OperationType,
  payload: MataKuliah | Question
): Promise<SyncQueueItem> {
  const db = await getDB();
  const item: SyncQueueItem = {
    id: generateId(),
    operation,
    entity_type: entityType,
    payload,
    created_at: new Date().toISOString(),
    retry_count: 0,
    status: "pending",
    error_message: null,
  };
  await db.put(IDB_STORE_SYNC_QUEUE, item);
  return item;
}

/**
 * Get all pending items from the sync queue
 */
export async function getPendingQueueItems(): Promise<SyncQueueItem[]> {
  const db = await getDB();
  return db.getAllFromIndex(IDB_STORE_SYNC_QUEUE, "by_status", "pending");
}

/**
 * Get all items from the sync queue (any status)
 */
export async function getAllQueueItems(): Promise<SyncQueueItem[]> {
  const db = await getDB();
  return db.getAll(IDB_STORE_SYNC_QUEUE);
}

/**
 * Update a sync queue item's status and retry count
 */
export async function updateQueueItemStatus(
  id: string,
  status: SyncQueueItem["status"],
  errorMessage?: string
): Promise<void> {
  const db = await getDB();
  const item = await db.get(IDB_STORE_SYNC_QUEUE, id);
  if (!item) return;

  await db.put(IDB_STORE_SYNC_QUEUE, {
    ...item,
    status,
    error_message: errorMessage ?? null,
    retry_count: status === "pending" ? item.retry_count + 1 : item.retry_count,
  });
}

/**
 * Remove a successfully synced item from the queue
 */
export async function removeQueueItem(id: string): Promise<void> {
  const db = await getDB();
  await db.delete(IDB_STORE_SYNC_QUEUE, id);
}

/**
 * Get count of pending items
 */
export async function getPendingCount(): Promise<number> {
  const db = await getDB();
  const pending = await db.getAllFromIndex(IDB_STORE_SYNC_QUEUE, "by_status", "pending");
  return pending.length;
}

/**
 * Get count of error items
 */
export async function getErrorCount(): Promise<number> {
  const db = await getDB();
  const all = await db.getAll(IDB_STORE_SYNC_QUEUE);
  return all.filter((item) => item.status === "error").length;
}

/**
 * Reset all error items back to pending for retry
 */
export async function retryAllErrors(): Promise<void> {
  const db = await getDB();
  const all = await db.getAll(IDB_STORE_SYNC_QUEUE);
  const errors = all.filter((item) => item.status === "error");
  const tx = db.transaction(IDB_STORE_SYNC_QUEUE, "readwrite");
  await Promise.all([
    ...errors.map((item) =>
      tx.store.put({ ...item, status: "pending", retry_count: 0, error_message: null })
    ),
    tx.done,
  ]);
}
