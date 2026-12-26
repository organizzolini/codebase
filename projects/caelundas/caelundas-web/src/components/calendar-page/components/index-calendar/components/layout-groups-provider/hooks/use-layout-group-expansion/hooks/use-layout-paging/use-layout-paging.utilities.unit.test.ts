import { describe, expect, it, vi } from "vitest";

import { readOnLeaves, readOnLevels } from "./use-layout-paging.utilities";

import type { LoadedGroup } from "../../../../../../../../../calendar-frame/events-api.types";

/**
 * A group with the first of `count` pages of events read, and the groups beneath it.
 */
function group(
  id: string,
  count: number,
  children: LoadedGroup[] = [],
): LoadedGroup {
  return {
    children,
    count: 1,
    events: { events: [], page: { count, page: 1, size: 1, total: count } },
    hasChildren: children.length > 0,
    id,
    key: id,
    label: id,
    level: 0,
  };
}

describe("use layout paging utilities", () => {
  describe(readOnLevels, () => {
    const level = { count: 2, page: 1, size: 1, total: 2 };

    it("reads on the top level and each open level with pages left", () => {
      const loadMore = vi.fn<(parent: string) => void>();

      readOnLevels({
        failed: new Set<string>(),
        loadMore,
        open: new Set(["a"]),
        pages: new Map([
          ["", level],
          ["a", level],
          ["b", level],
          ["c", { ...level, page: 2 }],
        ]),
      });

      expect(loadMore.mock.calls).toStrictEqual([[""], ["a"]]);
    });
  });

  describe("a parent whose read failed", () => {
    it("is left to Retry", () => {
      const loadMore = vi.fn<(parent: string) => void>();
      const loadMoreEvents = vi.fn<(parent: string) => void>();
      const failed = new Set(["", "a"]);
      const level = { count: 2, page: 1, size: 1, total: 2 };

      readOnLevels({
        failed,
        loadMore,
        open: new Set(["a"]),
        pages: new Map([
          ["", level],
          ["a", level],
        ]),
      });
      readOnLeaves({
        failed,
        groups: [group("a", 3)],
        loadMoreEvents,
        open: new Set(["a"]),
      });

      expect(loadMore).not.toHaveBeenCalled();
      expect(loadMoreEvents).not.toHaveBeenCalled();
    });
  });

  describe(readOnLeaves, () => {
    it("reads on the events of an open leaf with pages left, and of nothing beneath a closed group", () => {
      const loadMoreEvents = vi.fn<(parent: string) => void>();
      const groups = [
        group("a", 1, [group("a-x", 3)]),
        group("b", 3, [group("b-x", 3)]),
      ];

      readOnLeaves({
        failed: new Set<string>(),
        groups,
        loadMoreEvents,
        open: new Set(["a", "a-x", "b-x"]),
      });

      expect(loadMoreEvents.mock.calls).toStrictEqual([["a-x"]]);
    });

    it("reads nothing before any group is read", () => {
      const loadMoreEvents = vi.fn<(parent: string) => void>();

      readOnLeaves({
        failed: new Set<string>(),
        groups: null,
        loadMoreEvents,
        open: new Set(["a"]),
      });

      expect(loadMoreEvents).not.toHaveBeenCalled();
    });
  });

  describe("a group open in places that read their own events", () => {
    const level = { count: 2, page: 1, size: 1, total: 2 };

    it("reads on its level, and the events of the open places alone", () => {
      const loadMore = vi.fn<(parent: string) => void>();
      const loadMoreEvents = vi.fn<(parent: string) => void>();
      const read = { events: [], page: level };
      const open = new Set(["2026-03/0:a", "2026-03/0:a/1:x"]);

      readOnLevels({
        failed: new Set<string>(),
        loadMore,
        open,
        pages: new Map([["/0:a", level]]),
      });
      readOnLeaves({
        failed: new Set<string>(),
        groups: [
          {
            ...group("/0:a", 1, [
              {
                ...group("/0:a/1:x", 1),
                events: null,
                placeEvents: new Map([
                  ["2026-03", read],
                  ["2026-04", read],
                ]),
              },
            ]),
            events: null,
          },
        ],
        loadMoreEvents,
        open,
      });

      expect(loadMore.mock.calls).toStrictEqual([["/0:a"]]);
      expect(loadMoreEvents.mock.calls).toStrictEqual([["2026-03/0:a/1:x"]]);
    });
  });
});
