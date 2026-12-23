/**
 * Helpers for recovering cleanly when a client tab hits a stale Next.js
 * build chunk after a fresh production deployment.
 */

const RELOAD_STORAGE_KEY = "rn_chunk_reload_at";
const RELOAD_COOLDOWN_MS = 15_000;

export function isChunkLoadError(error: unknown): boolean {
  const name = typeof (error as any)?.name === "string" ? (error as any).name : "";
  const message = typeof (error as any)?.message === "string" ? (error as any).message : String(error || "");
  const combined = `${name} ${message}`;
  return /ChunkLoadError|Failed to load chunk|Loading chunk [\w-]+ failed|Importing a module script failed/i.test(
    combined
  );
}

/**
 * Triggers at most one hard reload within a 15s window on ChunkLoadError
 * so users on stale pre-deploy tabs recover automatically without reload loops.
 */
export function attemptChunkErrorAutoReload(error: unknown): boolean {
  if (typeof window === "undefined" || !isChunkLoadError(error)) {
    return false;
  }
  try {
    const lastReload = Number(window.sessionStorage.getItem(RELOAD_STORAGE_KEY) || "0");
    const now = Date.now();
    if (lastReload && now - lastReload < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_STORAGE_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}
