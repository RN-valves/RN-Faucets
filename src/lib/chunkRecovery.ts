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
 * Forces a cache-bypassing navigation to the current URL so stale browser/CDN
 * HTML or RSC caches cannot serve deleted chunk references on reload.
 */
export function forceCacheBustedReload(): void {
  if (typeof window === "undefined") return;
  try {
    if ("caches" in window && typeof window.caches?.keys === "function") {
      window.caches.keys().then((keys) => {
        keys.forEach((k) => window.caches.delete(k).catch(() => {}));
      }).catch(() => {});
    }
    const url = new URL(window.location.href);
    url.searchParams.set("_v", String(Date.now()));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

/**
 * Triggers at most one cache-busted reload within a 15s window on ChunkLoadError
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
    forceCacheBustedReload();
    return true;
  } catch {
    return false;
  }
}
