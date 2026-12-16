import { logClientError } from "./diagnostics";

const DB_NAME = "pocket-budget-local";
const DB_VERSION = 1;
const STATE_STORE = "state";
const STATE_KEY = "primary";
const LEGACY_KEY = "pocket-budget";
const ENVELOPE_VERSION = 1;

type StoredState = { tx?: unknown[]; budgets?: unknown[]; goals?: unknown[]; [key: string]: unknown };
type StoredEnvelope = { __pocketBudgetEnvelope: 1; revision: number; state: StoredState };
type ReadRecord = { state: StoredState; revision: number };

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
function readState(db: IDBDatabase): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = db.transaction(STATE_STORE, "readonly").objectStore(STATE_STORE).get(STATE_KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to read local database"));
  });
}
function writeState(db: IDBDatabase, value: StoredEnvelope): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STATE_STORE, "readwrite");
    transaction.objectStore(STATE_STORE).put(value, STATE_KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to save local database"));
    transaction.onabort = () => reject(transaction.error ?? new Error("Local database write was aborted"));
  });
}
function isState(value: unknown): value is StoredState {
  return Boolean(value && typeof value === "object" && Array.isArray((value as StoredState).tx));
}
function unpack(value: unknown): ReadRecord | undefined {
  if (!value || typeof value !== "object") return undefined;
  const candidate = value as Partial<StoredEnvelope>;
  if (candidate.__pocketBudgetEnvelope === ENVELOPE_VERSION && Number.isSafeInteger(candidate.revision) && candidate.revision! >= 0 && isState(candidate.state)) {
    return { state: candidate.state, revision: candidate.revision! };
  }
  // Backward compatibility for the original IndexedDB and localStorage formats.
  if (isState(value)) return { state: value, revision: 0 };
  return undefined;
}
function readRecovery(): ReadRecord | undefined {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return undefined;
    return unpack(JSON.parse(raw));
  } catch (error) {
    logClientError("legacy-storage-load", error);
    return undefined;
  }
}
function envelope(record: ReadRecord): StoredEnvelope {
  return { __pocketBudgetEnvelope: ENVELOPE_VERSION, revision: record.revision, state: record.state };
}
function writeRecovery(record: ReadRecord): void {
  try { localStorage.setItem(LEGACY_KEY, JSON.stringify(envelope(record))); }
  catch (error) { logClientError("legacy-storage-save", error); }
}

export async function loadLocalState<T extends StoredState>(fallback: T): Promise<T> {
  let db: IDBDatabase | undefined;
  const recovery = readRecovery();
  try {
    db = await openDatabase();
    const primary = unpack(await readState(db));
    // A newer recovery snapshot means a previous IndexedDB write failed. Reconcile it
    // before returning so a later successful IndexedDB read cannot resurrect stale data.
    if (recovery && (!primary || recovery.revision > primary.revision)) {
      await writeState(db, envelope(recovery));
      return recovery.state as T;
    }
    if (primary) {
      if (!recovery || primary.revision > recovery.revision) writeRecovery(primary);
      return primary.state as T;
    }
    const imported = recovery ?? { state: fallback, revision: 0 };
    await writeState(db, envelope(imported));
    writeRecovery(imported);
    return imported.state as T;
  } catch (error) {
    logClientError("indexeddb-load", error);
    return (recovery?.state ?? fallback) as T;
  } finally { db?.close(); }
}

// Serialize writes so rapid CRUD actions cannot complete out of order.
let writeQueue: Promise<void> = Promise.resolve();
export function saveLocalState(value: StoredState): Promise<void> {
  const snapshot = structuredClone(value);
  writeQueue = writeQueue.then(async () => {
    let db: IDBDatabase | undefined;
    let revision = (readRecovery()?.revision ?? 0) + 1;
    try {
      db = await openDatabase();
      const current = unpack(await readState(db));
      revision = Math.max(revision, (current?.revision ?? 0) + 1);
      const next = { state: snapshot, revision };
      await writeState(db, envelope(next));
      writeRecovery(next);
    } catch (error) {
      logClientError("indexeddb-save", error);
      // Persist a monotonically newer recovery record. loadLocalState will reconcile it
      // into IndexedDB when the database becomes writable again.
      writeRecovery({ state: snapshot, revision });
    } finally { db?.close(); }
  });
  return writeQueue;
}
