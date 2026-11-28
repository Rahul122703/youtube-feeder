import "server-only";

type Entry = { promise: Promise<unknown>; expires: number };

const store = new Map<string, Entry>();

/**
 * Tiny in-memory TTL cache that also de-duplicates concurrent requests.
 * (Next's fetch cache can't hold YouTube channel pages: they are ~3 MB.)
 */
export function cached<T>(key: string, ttlMs: number, load: () => Promise<T>, fresh = false): Promise<T> {
  const hit = store.get(key);
  if (!fresh && hit && hit.expires > Date.now()) return hit.promise as Promise<T>;

  const promise = load();
  store.set(key, { promise, expires: Date.now() + ttlMs });
  promise.catch(() => {
    if (store.get(key)?.promise === promise) store.delete(key);
  });
  return promise;
}
