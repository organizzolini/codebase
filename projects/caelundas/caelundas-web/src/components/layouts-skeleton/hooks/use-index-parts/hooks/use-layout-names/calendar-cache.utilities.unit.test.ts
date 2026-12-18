import { describe, expect, it, vi } from "vitest";

import { CACHED_READS } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.constants";

import { readCached } from "./calendar-cache.utilities";

describe(readCached, () => {
  it("reads once for the same key, and answers the next from memory", async () => {
    const cache = new Map<string, Promise<number>>();
    const read = vi.fn<() => Promise<number>>().mockResolvedValue(7);

    await expect(readCached(cache, "key", read)).resolves.toBe(7);
    await expect(readCached(cache, "key", read)).resolves.toBe(7);

    expect(read).toHaveBeenCalledTimes(1);
  });

  it("forgets a read that failed, so the next one asks again", async () => {
    const cache = new Map<string, Promise<number>>();
    const read = vi
      .fn<() => Promise<number>>()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue(7);

    await expect(readCached(cache, "key", read)).rejects.toThrow("down");
    await expect(readCached(cache, "key", read)).resolves.toBe(7);

    expect(read).toHaveBeenCalledTimes(2);
  });

  it("keeps the most recent reads, so the least recently read goes first", async () => {
    const cache = new Map<string, Promise<number>>();
    const read = vi.fn<() => Promise<number>>().mockResolvedValue(1);

    for (let key = 0; key < CACHED_READS; key += 1) {
      await readCached(cache, String(key), read);
    }

    // Read again, so it is no longer the oldest.
    await readCached(cache, "0", read);
    await readCached(cache, "new", read);

    expect(cache.size).toBe(CACHED_READS);
    expect(cache.has("0")).toBe(true);
    expect(cache.has("1")).toBe(false);
  });
});
