const DIAGNOSTICS_KEY = "pocket-budget-diagnostics";
const MAX_ENTRIES = 100;
export type DiagnosticEntry = { id: string; timestamp: string; category: string; message: string; appVersion: string };
export function logClientError(category: string, error: unknown): void {
  if (typeof window === "undefined") return;
  const message = error instanceof Error ? error.message : String(error ?? "Unknown error");
  const entry: DiagnosticEntry = { id: Date.now() + "-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), category, message: message.slice(0, 500), appVersion: "1.1.0" };
  try {
    const current = JSON.parse(localStorage.getItem(DIAGNOSTICS_KEY) ?? "[]") as DiagnosticEntry[];
    localStorage.setItem(DIAGNOSTICS_KEY, JSON.stringify([...current, entry].slice(-MAX_ENTRIES)));
  } catch { /* Diagnostics must never interrupt financial workflows. */ }
  if (process.env.NODE_ENV !== "production") console.error("[Pocket Budget]", category, message);
}