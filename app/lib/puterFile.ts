// Serialize preview reads from the home page to avoid Puter 429 errors.
// Requests for the same path share one promise instead of creating duplicates.
const MAX_CONCURRENT_READS = 1;
const MAX_ATTEMPTS = 4;
let activeReads = 0;
const waiters: Array<() => void> = [];
const cache = new Map<string, Promise<Blob | undefined>>();

async function acquireSlot(): Promise<void> {
  if (activeReads >= MAX_CONCURRENT_READS) {
    await new Promise<void>((resolve) => waiters.push(resolve));
  }
  activeReads += 1;
}

function releaseSlot(): void {
  activeReads = Math.max(0, activeReads - 1);
  waiters.shift()?.();
}

function isRateLimitError(error: unknown): boolean {
  const value = error as { code?: string; message?: string; error?: string };
  return value?.code === "too_many_requests" ||
    /too many concurrent requests|429|rate.?limit/i.test(
      `${value?.message ?? ""} ${value?.error ?? ""}`,
    );
}

export function readPuterFile(
  path: string,
  read: (filePath: string) => Promise<Blob | undefined>,
): Promise<Blob | undefined> {
  if (!path) return Promise.resolve(undefined);

  const existing = cache.get(path);
  if (existing) return existing;

  const request = (async () => {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      await acquireSlot();
      try {
        return (await read(path)) ?? undefined;
      } catch (error) {
        if (!isRateLimitError(error) || attempt === MAX_ATTEMPTS - 1) {
          console.warn("Resume preview could not be loaded from Puter.", error);
          return undefined;
        }
      } finally {
        releaseSlot();
      }

      // Exponential backoff gives the API time to clear its concurrency limit.
      const delay = 1200 * 2 ** attempt + Math.floor(Math.random() * 300);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
    return undefined;
  })();

  cache.set(path, request);
  request.then((blob) => {
    if (!blob) cache.delete(path);
  });
  return request;
}

export function revokeObjectUrl(url: string): void {
  if (url.startsWith("blob:")) URL.revokeObjectURL(url);
}
