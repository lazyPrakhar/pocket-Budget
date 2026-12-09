import { logClientError } from "./diagnostics";
const DB_NAME = "pocket-budget-local";
const DB_VERSION = 1;
const STATE_STORE = "state";
const STATE_KEY = "primary";
const LEGACY_KEY = "pocket-budget";
type StoredState = { tx?: unknown[]; budgets?: unknown[]; goals?: unknown[]; [key: string]: unknown };

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("IndexedDB is unavailable")); return; }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STATE_STORE)) request.result.createObjectStore(STATE_STORE); };
    request.onsuccess = () => { request.result.onversionchange = () => request.result.close(); resolve(request.result); };
    request.onerror = () => reject(request.error ?? new Error("Unable to open local database"));
    request.onblocked = () => reject(new Error("Local database upgrade is blocked"));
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
function readLegacy<T extends StoredState>(fallback: T): T {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.tx)) return fallback;
    return parsed;
  } catch (error) { logClientError("legacy-storage-load", error); return fallback; }
}

export async function loadLocalState<T extends StoredState>(fallback: T): Promise<T> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDatabase();
    const current = await readState(db);
    // The IndexedDB record is authoritative, including an intentionally empty transaction array.
    if (current !== undefined) return current as T;
    // Import legacy localStorage exactly once, only when the database has no primary record.
    const legacy = readLegacy<T>(fallback);
    await writeState(db, legacy);
    return legacy;
  } catch (error) {
    logClientError("indexeddb-load", error);
    // localStorage is used only as a fallback when IndexedDB cannot be opened/read.
    return readLegacy(fallback);
  } finally { db?.close(); }
}

// Serialize writes so rapid CRUD actions cannot complete out of order.
let writeQueue: Promise<void> = Promise.resolve();
export function saveLocalState(value: StoredState): Promise<void> {
  const snapshot = structuredClone(value);
  writeQueue = writeQueue.then(async () => {
    let db: IDBDatabase | undefined;
    try {
      db = await openDatabase();
      await writeState(db, snapshot);\n      // Keep a current recovery copy for browsers where IndexedDB later becomes unavailable.\n      try { localStorage.setItem(LEGACY_KEY, JSON.stringify(snapshot)); }\n      catch (mirrorError) { logClientError("legacy-storage-mirror", mirrorError); }
    } catch (error) {
      logClientError("indexeddb-save", error);
      try { localStorage.setItem(LEGACY_KEY, JSON.stringify(snapshot)); }
      catch (fallbackError) { logClientError("legacy-storage-save", fallbackError); }
    } finally { db?.close(); }
  });
  return writeQueue;
}
