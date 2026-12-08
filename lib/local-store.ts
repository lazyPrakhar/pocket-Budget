import { logClientError } from "./diagnostics";
const DB_NAME = "pocket-budget-local";
const DB_VERSION = 1;
const STATE_STORE = "state";
const STATE_KEY = "primary";
type StoredState = { tx?: unknown[]; budgets?: unknown[]; goals?: unknown[]; [key: string]: unknown };
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("IndexedDB is unavailable in this browser")); return; }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STATE_STORE)) request.result.createObjectStore(STATE_STORE); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to open local database"));
    request.onblocked = () => reject(new Error("Local database upgrade is blocked by another tab"));
  });
}
function readState(db: IDBDatabase): Promise<StoredState | undefined> {
  return new Promise((resolve, reject) => {
    const request = db.transaction(STATE_STORE, "readonly").objectStore(STATE_STORE).get(STATE_KEY);
    request.onsuccess = () => resolve(request.result as StoredState | undefined);
    request.onerror = () => reject(request.error ?? new Error("Unable to read local database"));
  });
}
function writeState(db: IDBDatabase, value: StoredState): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STATE_STORE, "readwrite");
    transaction.objectStore(STATE_STORE).put(value, STATE_KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to save local database"));
    transaction.onabort = () => reject(transaction.error ?? new Error("Local database write was aborted"));
  });
}
export async function loadLocalState<T extends StoredState>(fallback: T): Promise<T> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDatabase();
    const current = await readState(db);
    if (current) return current as T;
    // One-time, non-destructive migration from the original localStorage MVP.
    const legacy = localStorage.getItem("pocket-budget");
    if (legacy) { const parsed = JSON.parse(legacy) as T; await writeState(db, parsed); return parsed; }
    return fallback;
  } catch (error) {
    logClientError("local-storage-load", error);
    try { const legacy = localStorage.getItem("pocket-budget"); return legacy ? JSON.parse(legacy) as T : fallback; }
    catch (fallbackError) { logClientError("legacy-storage-load", fallbackError); return fallback; }
  } finally { db?.close(); }
}
export async function saveLocalState(value: StoredState): Promise<void> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDatabase();
    await writeState(db, value);
    // Retain a compatibility copy until cloud sync has been implemented and verified.
    localStorage.setItem("pocket-budget", JSON.stringify(value));
  } catch (error) {
    logClientError("local-storage-save", error);
    try { localStorage.setItem("pocket-budget", JSON.stringify(value)); }
    catch (fallbackError) { logClientError("legacy-storage-save", fallbackError); }
  } finally { db?.close(); }
}