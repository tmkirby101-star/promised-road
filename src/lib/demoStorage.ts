// The demo has no account system. Persistent storage is opt-in per visit;
// temporary mode never reads or writes a previous visitor's saved progress.
export type DemoMode = 'temporary' | 'saved';
export const CHAPTER_KEY = 'promised-road:v1';
export const ARCADE_KEY = 'promised-road:arcade:v1';
export const NAV_KEY = 'promised-road:nav:v1';
export const BOOKMARK_KEY = 'promised-road:creation-bookmark:v1';
export const SAVED_AT_KEY = 'promised-road:saved-at:v1';
export const RESET_MARKER = 'promised-road:reset:v1';

let mode: DemoMode = 'temporary';
export const getDemoMode = (): DemoMode => mode;
export function setDemoMode(next: DemoMode) { mode = next; }

export function clearSavedDemo(): boolean {
  // Never clear unrelated data on the origin. Old v1 names remain supported.
  let ok = true;
  for (const key of [CHAPTER_KEY, ARCADE_KEY, NAV_KEY, BOOKMARK_KEY, SAVED_AT_KEY]) {
    try { localStorage.removeItem(key); } catch { ok = false; }
  }
  // Other updated tabs return to the start rather than restoring stale records.
  try { localStorage.setItem(RESET_MARKER, String(Date.now())); } catch { ok = false; }
  return ok;
}

export function markDemoSaved() {
  try { localStorage.setItem(SAVED_AT_KEY, new Date().toISOString()); } catch { /* metadata is optional */ }
}
export function savedDemoDate(): string | null {
  try {
    const raw = localStorage.getItem(SAVED_AT_KEY);
    const date = raw ? new Date(raw) : null;
    return date && Number.isFinite(date.getTime()) ? date.toLocaleDateString() : null;
  } catch { return null; }
}
// Explicit adult-facing local copy. No server endpoint or plaintext credentials.
// Existing storage is not deleted, even if a copy cannot be downloaded.
export function downloadSavedDemoCopy(): boolean {
  try {
    const data: Record<string, unknown> = {};
    for (const key of [CHAPTER_KEY, ARCADE_KEY, NAV_KEY, BOOKMARK_KEY, SAVED_AT_KEY]) {
      const raw = localStorage.getItem(key);
      if (raw !== null) data[key] = raw;
    }
    if (Object.keys(data).length === 0) return false;
    const blob = new Blob([JSON.stringify({ type: 'promised-road-local-demo', savedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'promised-road-local-demo-copy.json';
    document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch { return false; }
}
