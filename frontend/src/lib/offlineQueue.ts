import { openDB } from "idb";

const DB_NAME = "krishi-verify-offline";
const STORE_NAME = "pending_submissions";

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    },
  });
}

export async function enqueueOffline(endpoint: string, payload: unknown) {
  const db = await getDb();
  await db.add(STORE_NAME, { endpoint, payload, createdAt: new Date().toISOString() });
}

export async function getPendingCount(): Promise<number> {
  const db = await getDb();
  return db.count(STORE_NAME);
}

export async function syncOfflineQueue(apiBase: string): Promise<number> {
  const db = await getDb();
  const items = await db.getAll(STORE_NAME);
  let synced = 0;
  for (const item of items) {
    try {
      const res = await fetch(`${apiBase}${item.endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item.payload),
      });
      if (res.ok) {
        await db.delete(STORE_NAME, item.id);
        synced++;
      }
    } catch {
      // Still offline
    }
  }
  return synced;
}
