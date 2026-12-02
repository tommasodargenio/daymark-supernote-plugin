/**
 * Tiny shared state between the button handler (no UI) and the plugin view.
 * Both run in the same JS runtime (spike Q9), so a module-level store is enough.
 */
/** 'closed' renders nothing, so no screen (or its timers) lives behind a closed view. */
export type Mode = 'error' | 'settings' | 'closed';

let lastError: string | null = null;
let mode: Mode = 'settings';
const listeners = new Set<() => void>();

const notify = () => listeners.forEach(l => l());

export function getLastError(): string | null {
  return lastError;
}

export function setLastError(msg: string | null): void {
  lastError = msg;
  notify();
}

export function getMode(): Mode {
  return mode;
}

export function setMode(m: Mode): void {
  mode = m;
  notify();
}

/** For useSyncExternalStore; returns the unsubscribe function. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
