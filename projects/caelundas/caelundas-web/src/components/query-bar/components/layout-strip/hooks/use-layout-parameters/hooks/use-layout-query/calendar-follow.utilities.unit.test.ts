import { beforeEach, describe, expect, it, vi } from "vitest";

import { OPENING_VIEW_SEARCH } from "../../../../../view-strip/view-strip.constants";

import {
  answerReload,
  readFollowing,
  resetFollowing,
  toOpeningSearch,
} from "./calendar-follow.utilities";

import type { LinkSearch } from "./calendar-follow.types";

const MARCH: LinkSearch = { layout: "month", "layout.date": "2026-03-01" };
const APRIL: LinkSearch = { layout: "month", "layout.date": "2026-04-01" };
const JUNE: LinkSearch = { layout: "month", "layout.date": "2026-05-01" };
const MARCH_ON_A_SKY: LinkSearch = { ...MARCH, "skyfield.lat": 51.5 };

/**
 * A read answering its link's date once the test lets it, which rejects when aborted if told to.
 */
function holdReads(options: Readonly<{ isAbortable?: boolean }> = {}): {
  readonly read: (search: LinkSearch, signal: AbortSignal) => Promise<string>;
  readonly reads: string[];
  readonly release: () => void;
  readonly signals: AbortSignal[];
} {
  const reads: string[] = [];
  const signals: AbortSignal[] = [];
  let release: () => void = () => {
    // Replaced when a read waits.
  };
  let gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  return {
    read: async (search, signal) => {
      const date = String(search["layout.date"]);

      reads.push(date);
      signals.push(signal);
      await (options.isAbortable === true
        ? Promise.race([
            gate,
            new Promise<never>((_resolve, reject) => {
              signal.addEventListener("abort", () => {
                reject(new Error("The read was aborted"));
              });
            }),
          ])
        : gate);

      return date;
    },
    reads,
    release: () => {
      release();
      gate = new Promise<void>((resolve) => {
        release = resolve;
      });
    },
    signals,
  };
}

/**
 * Whether a preload of the link would reload: it is not the link loaded, or a load runs. A preload records nothing.
 */
function isReloading(search: LinkSearch): boolean {
  return answerReload(search, { isPreload: true });
}

/**
 * The options of a run that is no preload and is not aborted.
 */
function runOf(
  read: (search: LinkSearch, signal: AbortSignal) => Promise<string>,
): {
  abortController: AbortController;
  isPreload: boolean;
  read: (search: LinkSearch, signal: AbortSignal) => Promise<string>;
} {
  return { abortController: new AbortController(), isPreload: false, read };
}

describe("calendar follow utilities", () => {
  describe(readFollowing, () => {
    beforeEach(() => {
      resetFollowing();
    });

    it("reads a link once when no navigation asks for another", async () => {
      const read = vi
        .fn<(search: LinkSearch, signal: AbortSignal) => Promise<string>>()
        .mockResolvedValue("March");

      await expect(readFollowing(MARCH, runOf(read))).resolves.toBe("March");

      expect(read).toHaveBeenCalledTimes(1);
      expect(isReloading(MARCH)).toBe(false);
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
      expect(isReloading(APRIL)).toBe(false);
    });

    it("reads on until the last read is the last link asked for", async () => {
      const held = holdReads();
      const running = readFollowing(MARCH, runOf(held.read));

      answerReload(APRIL, { isPreload: false });
      held.release();
      await vi.waitFor(() => {
        expect(held.reads).toHaveLength(2);
      });
      answerReload(JUNE, { isPreload: false });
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
      answerReload(JUNE, { isPreload: false });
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

    it("aborts the read of the link when a navigation asks for a link with another key", async () => {
      const held = holdReads({ isAbortable: true });
      const running = readFollowing(MARCH, runOf(held.read));

      answerReload(APRIL, { isPreload: false });

      expect(held.signals[0]?.aborted).toBe(true);

      await vi.waitFor(() => {
        expect(held.reads).toHaveLength(2);
      });
      held.release();

      await expect(running).resolves.toBe("2026-04-01");
    });

    it("does not abort the read for a link with its own key, or for a preload", async () => {
      const held = holdReads({ isAbortable: true });
      const running = readFollowing(MARCH, runOf(held.read));

      answerReload(MARCH_ON_A_SKY, { isPreload: false });
      answerReload(APRIL, { isPreload: true });

      expect(held.signals[0]?.aborted).toBe(false);

      held.release();

      await expect(running).resolves.toBe("2026-03-01");
    });

    it("aborts the read when the router aborts its own controller", async () => {
      const held = holdReads({ isAbortable: true });
      const options = runOf(held.read);
      const running = readFollowing(MARCH, options);

      options.abortController.abort();

      expect(held.signals[0]?.aborted).toBe(true);
      await expect(running).rejects.toThrow("The read was aborted");
    });

    it("returns the later link's data, not the abort of the first read", async () => {
      const held = holdReads({ isAbortable: true });
      const running = readFollowing(MARCH, runOf(held.read));

      answerReload(APRIL, { isPreload: false });
      await vi.waitFor(() => {
        expect(held.reads).toStrictEqual(["2026-03-01", "2026-04-01"]);
      });
      held.release();

      await expect(running).resolves.toBe("2026-04-01");
      expect(held.signals[1]?.aborted).toBe(false);
    });

    it("ends on the first link's data when the links go forward and come back during its read", async () => {
      const held = holdReads({ isAbortable: true });
      const running = readFollowing(MARCH, runOf(held.read));

      answerReload(APRIL, { isPreload: false });
      answerReload(MARCH, { isPreload: false });
      await vi.waitFor(() => {
        expect(held.reads).toStrictEqual(["2026-03-01", "2026-03-01"]);
      });
      held.release();

      await expect(running).resolves.toBe("2026-03-01");
      expect(isReloading(MARCH)).toBe(false);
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
      expect(isReloading(MARCH)).toBe(true);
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
      expect(isReloading(APRIL)).toBe(false);
    });

    it("reads the later link rather than show the error of the earlier", async () => {
      const read = vi
        .fn<(search: LinkSearch, signal: AbortSignal) => Promise<string>>()
        .mockRejectedValueOnce(new Error("March is down"))
        .mockResolvedValueOnce("April");
      const running = readFollowing(MARCH, runOf(read));

      // The first read has begun and not yet failed, as a navigation can arrive.
      answerReload(APRIL, { isPreload: false });

      await expect(running).resolves.toBe("April");
      expect(read).toHaveBeenNthCalledWith(2, APRIL, expect.any(AbortSignal));
    });

    it("shows the error of the last read when no other link was asked for", async () => {
      const read = vi
        .fn<(search: LinkSearch, signal: AbortSignal) => Promise<string>>()
        .mockRejectedValue(new Error("March is down"));
      const running = readFollowing(MARCH, runOf(read));

      await expect(running).rejects.toThrow("March is down");
    });

    it("is running until it ends, and not after a failure", async () => {
      const held = holdReads();
      const running = readFollowing(MARCH, runOf(held.read));

      // The link of the run is the one loaded, so only the run itself reloads for it.
      expect(isReloading(MARCH)).toBe(true);

      held.release();
      await running;

      expect(isReloading(MARCH)).toBe(false);

      const failing = vi
        .fn<(search: LinkSearch, signal: AbortSignal) => Promise<string>>()
        .mockRejectedValue(new Error("down"));

      await expect(readFollowing(MARCH, runOf(failing))).rejects.toThrow(
        "down",
      );

      expect(isReloading(MARCH)).toBe(false);
    });

    it("leaves the key of the later run when an earlier one ends after it", async () => {
      const older = holdReads();
      const later = holdReads();
      const olderRun = readFollowing(MARCH, runOf(older.read));
      const laterRun = readFollowing(APRIL, runOf(later.read));

      later.release();
      await laterRun;
      older.release();
      await olderRun;

      expect(isReloading(APRIL)).toBe(false);
    });

    it("leaves a later run running when an earlier one ends", async () => {
      const older = holdReads();
      const later = holdReads();
      const olderRun = readFollowing(MARCH, runOf(older.read));
      const laterRun = readFollowing(APRIL, runOf(later.read));

      older.release();
      await olderRun;

      expect(isReloading(APRIL)).toBe(true);

      later.release();
      await laterRun;

      expect(isReloading(APRIL)).toBe(false);
    });
  });

  describe(answerReload, () => {
    beforeEach(() => {
      resetFollowing();
    });

    /**
     * Loads the link, as a visit does, and leaves nothing running.
     */
    async function load(search: LinkSearch): Promise<void> {
      const read = vi
        .fn<(search: LinkSearch, signal: AbortSignal) => Promise<string>>()
        .mockResolvedValue("loaded");

      await readFollowing(search, runOf(read));
    }

    it("reloads for a link other than the one loaded", async () => {
      await load(MARCH);

      expect(answerReload(APRIL, { isPreload: false })).toBe(true);
    });

    it("does not reload for a link with the key of the one loaded while nothing runs", async () => {
      await load(MARCH);

      expect(answerReload(MARCH_ON_A_SKY, { isPreload: false })).toBe(false);
    });

    it("reloads for any link while a load runs, so the router joins it", async () => {
      const held = holdReads();
      const running = readFollowing(MARCH, runOf(held.read));

      expect(answerReload(MARCH_ON_A_SKY, { isPreload: false })).toBe(true);

      held.release();
      await running;
    });

    it("is read by the load that runs, for a link a navigation asked for", async () => {
      const held = holdReads();
      const running = readFollowing(MARCH, runOf(held.read));

      answerReload(APRIL, { isPreload: false });
      held.release();
      await vi.waitFor(() => {
        expect(held.reads).toHaveLength(2);
      });
      held.release();

      await expect(running).resolves.toBe("2026-04-01");
    });

    it("records no link for a preload", async () => {
      const held = holdReads();
      const running = readFollowing(MARCH, runOf(held.read));

      answerReload(APRIL, { isPreload: true });
      held.release();

      await expect(running).resolves.toBe("2026-03-01");
      expect(held.reads).toStrictEqual(["2026-03-01"]);
    });
  });

  describe(toOpeningSearch, () => {
    beforeEach(() => {
      resetFollowing();
    });

    it("expands a bare opening link to Signs before any load has run", () => {
      expect(toOpeningSearch(MARCH)).toStrictEqual({
        ...MARCH,
        ...OPENING_VIEW_SEARCH,
      });
    });

    it("leaves a link with a filter, group or sort, or after the first load, unchanged", async () => {
      const withSort = {
        ...MARCH,
        sort: [{ direction: "asc", key: "name" }],
      };

      expect(toOpeningSearch(withSort)).toBe(withSort);

      const read = vi
        .fn<(search: LinkSearch, signal: AbortSignal) => Promise<string>>()
        .mockResolvedValue("loaded");

      await readFollowing(MARCH, runOf(read));

      expect(toOpeningSearch(APRIL)).toBe(APRIL);
    });
  });
});
