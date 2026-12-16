import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadLocalState, saveLocalState } from "../lib/local-store";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
}

const legacyKey = "pocket-budget";
const realIndexedDB = indexedDB;
const fallback = { tx: [], budgets: [], goals: [] };
const fixture = {
  tx: [{ id: 101, name: "Test groceries", amount: 42.5, type: "expense" }],
  budgets: [{ category: "Groceries", limit: 500, spent: 42.5 }],
  goals: [{ name: "Emergency fund", saved: 100, target: 1000 }],
};

function deleteDatabase() {
  return new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase("pocket-budget-local");
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Database deletion blocked by an open connection"));
  });
}
function recoveryState() {
  const value = JSON.parse(localStorage.getItem(legacyKey) ?? "null");
  return value?.__pocketBudgetEnvelope === 1 ? value.state : value;
}

beforeEach(async () => {
  vi.stubGlobal("localStorage", new MemoryStorage());
  vi.stubGlobal("window", {});
  vi.stubGlobal("indexedDB", realIndexedDB);
  await deleteDatabase();
});
afterEach(() => vi.unstubAllGlobals());

describe("local-first persistence and migration", () => {
  it("migrates an existing legacy localStorage snapshot into IndexedDB", async () => {
    localStorage.setItem(legacyKey, JSON.stringify(fixture));
    const loaded = await loadLocalState(fallback);
    expect(loaded).toEqual(fixture);
    expect(recoveryState()).toEqual(fixture);
    expect(await loadLocalState(fallback)).toEqual(fixture);
  });

  it("persists updated state and reads it back on the next load", async () => {
    await saveLocalState(fixture);
    expect(await loadLocalState(fallback)).toEqual(fixture);
    expect(recoveryState()).toEqual(fixture);
  });

  it("does not resurrect stale legacy transactions after the IndexedDB record is intentionally emptied", async () => {
    const stale = { ...fixture, tx: [{ id: 999, name: "Deleted demo", amount: 10, type: "expense" }] };
    localStorage.setItem(legacyKey, JSON.stringify(stale));
    await saveLocalState({ tx: [], budgets: fixture.budgets, goals: fixture.goals });
    expect((await loadLocalState(fallback)).tx).toEqual([]);
    expect(recoveryState().tx).toEqual([]);
  });

  it("serializes rapid writes and preserves the latest CRUD state", async () => {
    const first = { ...fixture, tx: [{ id: 1, name: "First", amount: 1, type: "expense" }] };
    const latest = { ...fixture, tx: [{ id: 2, name: "Latest", amount: 2, type: "expense" }] };
    await Promise.all([saveLocalState(first), saveLocalState(latest)]);
    expect((await loadLocalState(fallback)).tx).toEqual(latest.tx);
  });

  it("reconciles a newer local recovery snapshot after an IndexedDB outage", async () => {
    const stale = { ...fixture, tx: [{ id: 1, name: "Old", amount: 1, type: "expense" }] };
    const latest = { ...fixture, tx: [{ id: 2, name: "Saved during outage", amount: 2, type: "expense" }] };
    await saveLocalState(stale);

    vi.stubGlobal("indexedDB", undefined);
    await saveLocalState(latest);
    expect(recoveryState().tx).toEqual(latest.tx);

    vi.stubGlobal("indexedDB", realIndexedDB);
    expect((await loadLocalState(fallback)).tx).toEqual(latest.tx);
    expect((await loadLocalState(fallback)).tx).toEqual(latest.tx);
  });

  it("falls back to the legacy localStorage copy when IndexedDB is unavailable", async () => {
    localStorage.setItem(legacyKey, JSON.stringify(fixture));
    vi.stubGlobal("indexedDB", undefined);
    expect(await loadLocalState(fallback)).toEqual(fixture);
  });

  it("keeps saving through the legacy store when IndexedDB is unavailable", async () => {
    vi.stubGlobal("indexedDB", undefined);
    await saveLocalState(fixture);
    expect(recoveryState()).toEqual(fixture);
  });

  it("returns safe defaults when the legacy record contains malformed JSON", async () => {
    localStorage.setItem(legacyKey, "{not valid json");
    await expect(loadLocalState(fallback)).resolves.toEqual(fallback);
  });
});
