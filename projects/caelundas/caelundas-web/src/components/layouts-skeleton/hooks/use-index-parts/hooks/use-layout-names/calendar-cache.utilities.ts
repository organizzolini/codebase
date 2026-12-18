import { CACHED_READS } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.constants";

// 🌎 Public Functions

/**
 * Answers a read from a promise cache, keeping the most recent. A failed read
 * is forgotten, so Retry reads again.
 */
export async function readCached<TValue>(
  cache: Map<string, Promise<TValue>>,
  key: string,
  read: () => Promise<TValue>,
): Promise<TValue> {
  let value = cache.get(key);

  if (value === undefined) {
    value = read();
    value.catch(() => {
      cache.delete(key);
    });
  } else {
    // Moved to the back, so the least recently read goes first.
    cache.delete(key);
  }

  cache.set(key, value);

  for (const oldest of cache.keys()) {
    if (cache.size <= CACHED_READS) {
      break;
    }

    cache.delete(oldest);
  }

  return value;
}

// 🔏 Private Functions
