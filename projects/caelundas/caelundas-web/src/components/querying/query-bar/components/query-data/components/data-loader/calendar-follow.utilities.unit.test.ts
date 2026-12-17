import { beforeEach, describe, expect, it, vi } from "vitest";

import { getCalendarReloadKey } from "../data-search/calendar-search.utilities";

import { readFollowing } from "./calendar-follow.utilities";
import { askedLinks, loadedKeys } from "./calendar-loader.constants";
import { answerReload } from "./calendar-reload.utilities";

import type { LinkSearch } from "./calendar-follow.types";

const MARCH: LinkSearch = { layout: "month", "layout.date": "2026-03-01" };
const APRIL: LinkSearch = { layout: "month", "layout.date": "2026-04-01" };
const MAY: LinkSearch = { layout: "month", "layout.date": "2026-05-01" };

/**
 * A read that answers its link's date, once the test lets it, and a way to let it.
 */
function holdReads(): {
  readonly read: (search: LinkSearch) => Promise<string>;
  readonly reads: string[];
  readonly release: () => void;
} {
  const reads: string[] = [];
  let release: () => void = () => {
    // Replaced when a read waits.
  };
  let gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  return {
    read: async (search) => {
      const date = String(search["layout.date"]);

      reads.push(date);
      await gate;

      return date;
    },
    reads,
    release: () => {
      release();
      gate = new Promise<void>((resolve) => {
        release = resolve;
      });
    },
  };
}

/**
 * The options of a run that is no preload and is not aborted.
 */
function runOf(read: (search: LinkSearch) => Promise<string>): {
  abortController: AbortController;
  isPreload: boolean;
  read: (search: LinkSearch) => Promise<string>;
} {
  return { abortController: new AbortController(), isPreload: false, read };
}

describe(readFollowing, () => {
  beforeEach(() => {
    loadedKeys.current = "";
    askedLinks.count = 0;
    askedLinks.link = undefined;
    askedLinks.run = undefined;
  });

  it("reads a link once when no navigation asks for another", async () => {
    const read = vi
      .fn<(search: LinkSearch) => Promise<string>>()
      .mockResolvedValue("March");

    await expect(readFollowing(MARCH, runOf(read))).resolves.toBe("March");

    expect(read).toHaveBeenCalledTimes(1);
    expect(loadedKeys.current).toBe(getCalendarReloadKey(MARCH));
  });

  it("reads the link a navigation asked for during the read, and returns that one", async () => {
    const held = holdReads();
    const running = readFollowing(MARCH, runOf(held.read));

    answerReload(APRIL, { isPreload: false });
    held.release();
    await vi.waitFor(() => {
      expect(held.reads).toStrictEqual(["2026-03-01", "2026-04-01"]);
    });
    held.release();

    await expect(running).resolves.toBe("2026-04-01");
    expect(loadedKeys.current).toBe(getCalendarReloadKey(APRIL));
  });

  it("reads on until the last read is the last link asked for", async () => {
    const held = holdReads();
    const running = readFollowing(MARCH, runOf(held.read));

    answerReload(APRIL, { isPreload: false });
    held.release();
    await vi.waitFor(() => {
      expect(held.reads).toHaveLength(2);
    });
    answerReload(MAY, { isPreload: false });
    held.release();
    await vi.waitFor(() => {
      expect(held.reads).toHaveLength(3);
    });
    held.release();

    await expect(running).resolves.toBe("2026-05-01");
    expect(held.reads).toStrictEqual([
      "2026-03-01",
      "2026-04-01",
      "2026-05-01",
    ]);
  });

  it("ends on the middle link when the links asked for go on and come back", async () => {
    const held = holdReads();
    const running = readFollowing(MARCH, runOf(held.read));

    answerReload(APRIL, { isPreload: false });
    answerReload(MAY, { isPreload: false });
    answerReload(APRIL, { isPreload: false });
    held.release();
    await vi.waitFor(() => {
      expect(held.reads).toHaveLength(2);
    });
    held.release();

    await expect(running).resolves.toBe("2026-04-01");
    expect(held.reads).toStrictEqual(["2026-03-01", "2026-04-01"]);
  });

  it("does not read again for a link with the key it read", async () => {
    const held = holdReads();
    const running = readFollowing(MARCH, runOf(held.read));

    answerReload({ ...MARCH, "skyfield.lat": 51.5 }, { isPreload: false });
    held.release();

    await expect(running).resolves.toBe("2026-03-01");
    expect(held.reads).toStrictEqual(["2026-03-01"]);
  });

  it("stops following once its abort controller is aborted", async () => {
    const held = holdReads();
    const options = runOf(held.read);
    const running = readFollowing(MARCH, options);

    answerReload(APRIL, { isPreload: false });
    options.abortController.abort();
    held.release();

    await expect(running).resolves.toBe("2026-03-01");
    expect(held.reads).toStrictEqual(["2026-03-01"]);
  });

  it("follows no link for a preload that no navigation joined", async () => {
    const held = holdReads();
    // A link asked for before the preload began, which it has no part in.
    answerReload(APRIL, { isPreload: false });
    const running = readFollowing(MARCH, {
      ...runOf(held.read),
      isPreload: true,
    });

    held.release();

    await expect(running).resolves.toBe("2026-03-01");
    expect(held.reads).toStrictEqual(["2026-03-01"]);
    expect(loadedKeys.current).toBe("");
  });

  it("follows a link a navigation asked for during a preload", async () => {
    const held = holdReads();
    const running = readFollowing(MARCH, {
      ...runOf(held.read),
      isPreload: true,
    });

    answerReload(APRIL, { isPreload: false });
    held.release();
    await vi.waitFor(() => {
      expect(held.reads).toHaveLength(2);
    });
    held.release();

    await expect(running).resolves.toBe("2026-04-01");
    expect(loadedKeys.current).toBe(getCalendarReloadKey(APRIL));
  });

  it("reads the newer link rather than show the error of the older", async () => {
    const read = vi
      .fn<(search: LinkSearch) => Promise<string>>()
      .mockRejectedValueOnce(new Error("March is down"))
      .mockResolvedValueOnce("April");
    const running = readFollowing(MARCH, runOf(read));

    // The first read has begun and not yet failed, as a navigation can arrive.
    answerReload(APRIL, { isPreload: false });

    await expect(running).resolves.toBe("April");
    expect(read).toHaveBeenNthCalledWith(2, APRIL);
  });

  it("shows the error of the last read when no other link was asked for", async () => {
    const read = vi
      .fn<(search: LinkSearch) => Promise<string>>()
      .mockRejectedValue(new Error("March is down"));
    const running = readFollowing(MARCH, runOf(read));

    await expect(running).rejects.toThrow("March is down");
  });

  it("is running until it ends, and not after a failure", async () => {
    const held = holdReads();
    const running = readFollowing(MARCH, runOf(held.read));

    expect(askedLinks.run).toBeDefined();

    held.release();
    await running;

    expect(askedLinks.run).toBeUndefined();

    const failing = vi
      .fn<(search: LinkSearch) => Promise<string>>()
      .mockRejectedValue(new Error("down"));

    await expect(readFollowing(MARCH, runOf(failing))).rejects.toThrow("down");

    expect(askedLinks.run).toBeUndefined();
  });

  it("leaves the key of the newer run when an older one ends after it", async () => {
    const older = holdReads();
    const newer = holdReads();
    const olderRun = readFollowing(MARCH, runOf(older.read));
    const newerRun = readFollowing(APRIL, runOf(newer.read));

    newer.release();
    await newerRun;
    older.release();
    await olderRun;

    expect(loadedKeys.current).toBe(getCalendarReloadKey(APRIL));
  });

  it("leaves a newer run running when an older one ends", async () => {
    const older = holdReads();
    const newer = holdReads();
    const olderRun = readFollowing(MARCH, runOf(older.read));
    const newerRun = readFollowing(APRIL, runOf(newer.read));

    older.release();
    await olderRun;

    expect(askedLinks.run).toBeDefined();

    newer.release();
    await newerRun;

    expect(askedLinks.run).toBeUndefined();
  });
});
