/**
 * IndexedDB wrapper for offline-first local storage
 * Uses the `idb` library for a Promise-based API
 */
import { openDB, type IDBPDatabase } from "idb";
import type { MataKuliah, Question, SyncQueueItem } from "@/types";
import {
  IDB_DATABASE_NAME,
  IDB_VERSION,
  IDB_STORE_MATA_KULIAH,
  IDB_STORE_QUESTIONS,
  IDB_STORE_SYNC_QUEUE,
} from "@/lib/constants";

type SoalBankDB = {
  [IDB_STORE_MATA_KULIAH]: {
    key: string;
    value: MataKuliah;
    indexes: { by_slug: string; by_updated_at: string };
  };
  [IDB_STORE_QUESTIONS]: {
    key: string;
    value: Question;
    indexes: { by_mata_kuliah: string; by_updated_at: string };
  };
  [IDB_STORE_SYNC_QUEUE]: {
    key: string;
    value: SyncQueueItem;
    indexes: { by_status: string; by_created_at: string };
  };
};

let dbInstance: IDBPDatabase<SoalBankDB> | null = null;

/**
 * Open (or reuse) the IndexedDB database
 */
export async function getDB(): Promise<IDBPDatabase<SoalBankDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<SoalBankDB>(IDB_DATABASE_NAME, IDB_VERSION, {
    upgrade(db) {
      // Mata Kuliah store
      if (!db.objectStoreNames.contains(IDB_STORE_MATA_KULIAH)) {
        const mkStore = db.createObjectStore(IDB_STORE_MATA_KULIAH, { keyPath: "id" });
        mkStore.createIndex("by_slug", "slug", { unique: true });
        mkStore.createIndex("by_updated_at", "updated_at");
      }

      // Questions store
      if (!db.objectStoreNames.contains(IDB_STORE_QUESTIONS)) {
        const qStore = db.createObjectStore(IDB_STORE_QUESTIONS, { keyPath: "id" });
        qStore.createIndex("by_mata_kuliah", "mata_kuliah_id");
        qStore.createIndex("by_updated_at", "updated_at");
      }

      // Sync queue store
      if (!db.objectStoreNames.contains(IDB_STORE_SYNC_QUEUE)) {
        const sqStore = db.createObjectStore(IDB_STORE_SYNC_QUEUE, { keyPath: "id" });
        sqStore.createIndex("by_status", "status");
        sqStore.createIndex("by_created_at", "created_at");
      }
    },
  });

  return dbInstance;
}

// ============================================================
// Mata Kuliah local operations
// ============================================================

export async function localGetAllMataKuliah(): Promise<MataKuliah[]> {
  const db = await getDB();
  return db.getAll(IDB_STORE_MATA_KULIAH);
}

export async function localGetMataKuliahBySlug(slug: string): Promise<MataKuliah | undefined> {
  const db = await getDB();
  return db.getFromIndex(IDB_STORE_MATA_KULIAH, "by_slug", slug);
}

export async function localGetMataKuliahById(id: string): Promise<MataKuliah | undefined> {
  const db = await getDB();
  return db.get(IDB_STORE_MATA_KULIAH, id);
}

export async function localUpsertMataKuliah(item: MataKuliah): Promise<void> {
  const db = await getDB();
  await db.put(IDB_STORE_MATA_KULIAH, item);
}

export async function localUpsertManyMataKuliah(items: MataKuliah[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(IDB_STORE_MATA_KULIAH, "readwrite");
  await Promise.all([...items.map((item) => tx.store.put(item)), tx.done]);
}

// ============================================================
// Questions local operations
// ============================================================

export async function localGetQuestionsByMataKuliah(mataKuliahId: string): Promise<Question[]> {
  const db = await getDB();
  return db.getAllFromIndex(IDB_STORE_QUESTIONS, "by_mata_kuliah", mataKuliahId);
}

export async function localGetQuestionById(id: string): Promise<Question | undefined> {
  const db = await getDB();
  return db.get(IDB_STORE_QUESTIONS, id);
}

export async function localUpsertQuestion(item: Question): Promise<void> {
  const db = await getDB();
  await db.put(IDB_STORE_QUESTIONS, item);
}

export async function localUpsertManyQuestions(items: Question[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(IDB_STORE_QUESTIONS, "readwrite");
  await Promise.all([...items.map((item) => tx.store.put(item)), tx.done]);
}

/**
 * Simple local text search (substring matching fallback for offline)
 */
export async function localSearchQuestions(query: string): Promise<Question[]> {
  const db = await getDB();
  const all = await db.getAll(IDB_STORE_QUESTIONS);
  const q = query.toLowerCase();
  return all.filter(
    (item) =>
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.tags.some((tag) => tag.toLowerCase().includes(q))
  );
}
