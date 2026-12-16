import { describe, expect, it, vi } from "vitest";

import { readOnLeaves, readOnLevels } from "./use-layout-paging.utilities";

import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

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
    events: { events: [], page: { count, limit: 1, page: 1, total: count } },
    hasChildren: children.length > 0,
    id,
    key: id,
    label: id,
    level: 0,
  };
}

describe("use layout paging utilities", () => {
  describe(readOnLevels, () => {
    const level = { count: 2, limit: 1, page: 1, total: 2 };

    it("reads on the top level and each open level with pages left", () => {
      const loadMore = vi.fn(async () => {});

      readOnLevels({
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

  describe(readOnLeaves, () => {
    it("reads on the events of an open leaf with pages left, and of nothing beneath a closed group", () => {
      const loadMoreEvents = vi.fn(async () => {});
      const groups = [
        group("a", 1, [group("a-x", 3)]),
        group("b", 3, [group("b-x", 3)]),
      ];

      readOnLeaves({
        groups,
        loadMoreEvents,
        open: new Set(["a", "a-x", "b-x"]),
      });

      expect(loadMoreEvents.mock.calls).toStrictEqual([["a-x"]]);
    });

    it("reads nothing before any group is read", () => {
      const loadMoreEvents = vi.fn(async () => {});

      readOnLeaves({ groups: null, loadMoreEvents, open: new Set(["a"]) });

      expect(loadMoreEvents).not.toHaveBeenCalled();
    });
  });
});
