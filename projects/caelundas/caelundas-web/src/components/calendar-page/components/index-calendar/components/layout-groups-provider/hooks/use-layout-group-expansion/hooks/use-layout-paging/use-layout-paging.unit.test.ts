import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutPaging } from "./use-layout-paging";

import type { LoadedGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseLayoutPagingProperties } from "./use-layout-paging.types";

/**
 * A group, with the first page of events it has read, of `count` pages.
 */
function leaf(id: string, count: null | number): LoadedGroup {
  return {
    children: [],
    count: 1,
    events:
      count === null
        ? null
        : {
            events: [],
            page: { count, page: 1, size: 1, total: count },
          },
    hasChildren: false,
    id,
    key: id,
    label: id,
    level: 1,
  };
}

// Every group the tests name is open, but where a test says otherwise.
const OPEN = new Set(["/0:a", "/0:a/1:x", "/0:b"]);

/**
 * A group with the first of `count` pages of events read, and the groups beneath it.
 */
function pagedGroup(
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

/** Reads on the events alone, as the hook does with no level's pages known. */
function readOnLeaves(
  reads: Readonly<{
    failed: ReadonlySet<string>;
    groups: LoadedGroup[] | null;
    loadMoreEvents: (parent: string) => void;
    open: ReadonlySet<string>;
  }>,
): void {
  renderHook(() => {
    useLayoutPaging({
      ...reads,
      loadMore: vi.fn<(parent: string) => void>(),
      pages: new Map(),
    });
  });
}

/** Reads on the levels alone, as the hook does when no group is loaded. */
function readOnLevels(
  reads: Readonly<{
    failed: ReadonlySet<string>;
    loadMore: (parent: string) => void;
    open: ReadonlySet<string>;
    pages: UseLayoutPagingProperties["pages"];
  }>,
): void {
  renderHook(() => {
    useLayoutPaging({
      ...reads,
      groups: null,
      loadMoreEvents: vi.fn<(parent: string) => void>(),
    });
  });
}

describe(useLayoutPaging, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutPaging({
        failed: new Set<string>(),
        groups: [],
        loadMore: vi.fn<(parent: string) => void>(),
        loadMoreEvents: vi.fn<(parent: string) => void>(),
        open: new Set(),
        pages: new Map(),
      }),
    );

    expect(result.current).toStrictEqual({});
  });

  it("reads the next page of a level with pages left, and of a leaf's events", () => {
    const loadMore = vi.fn<(parent: string) => void>();
    const loadMoreEvents = vi.fn<(parent: string) => void>();
    const parent: LoadedGroup = {
      ...leaf("/0:a", null),
      children: [leaf("/0:a/1:x", 3)],
      hasChildren: true,
    };

    renderHook(() => {
      useLayoutPaging({
        failed: new Set<string>(),
        groups: [parent],
        loadMore,
        loadMoreEvents,
        open: OPEN,
        pages: new Map([
          ["", { count: 2, page: 1, size: 1, total: 2 }],
          ["/0:a", { count: 1, page: 1, size: 1, total: 1 }],
        ]),
      });
    });

    expect(loadMore).toHaveBeenCalledExactlyOnceWith("");
    expect(loadMoreEvents).toHaveBeenCalledExactlyOnceWith("/0:a/1:x");
  });

  it("reads nothing once every page is in, or for a leaf that is closed", () => {
    const loadMore = vi.fn<(parent: string) => void>();
    const loadMoreEvents = vi.fn<(parent: string) => void>();

    renderHook(() => {
      useLayoutPaging({
        failed: new Set<string>(),
        groups: [leaf("/0:a", 1), leaf("/0:b", null)],
        loadMore,
        loadMoreEvents,
        open: OPEN,
        pages: new Map([["", { count: 1, page: 1, size: 1, total: 2 }]]),
      });
    });

    expect(loadMore).not.toHaveBeenCalled();
    expect(loadMoreEvents).not.toHaveBeenCalled();
  });

  it("reads nothing for a leaf, or a level, that is closed, however many pages it has kept", () => {
    const loadMore = vi.fn<(parent: string) => void>();
    const loadMoreEvents = vi.fn<(parent: string) => void>();
    const parent: LoadedGroup = {
      ...leaf("/0:a", null),
      children: [leaf("/0:a/1:x", 3)],
      hasChildren: true,
    };

    renderHook(() => {
      useLayoutPaging({
        failed: new Set<string>(),
        groups: [parent, leaf("/0:b", 3)],
        loadMore,
        loadMoreEvents,
        open: new Set(["/0:b"]),
        pages: new Map([
          ["/0:a", { count: 2, page: 1, size: 1, total: 2 }],
          ["/0:b", { count: 2, page: 1, size: 1, total: 2 }],
        ]),
      });
    });

    expect(loadMore).toHaveBeenCalledExactlyOnceWith("/0:b");
    expect(loadMoreEvents).toHaveBeenCalledExactlyOnceWith("/0:b");
  });

  describe("readOnLevels", () => {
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
        groups: [pagedGroup("a", 3)],
        loadMoreEvents,
        open: new Set(["a"]),
      });

      expect(loadMore).not.toHaveBeenCalled();
      expect(loadMoreEvents).not.toHaveBeenCalled();
    });
  });

  describe("readOnLeaves", () => {
    it("reads on the events of an open leaf with pages left, and of nothing beneath a closed group", () => {
      const loadMoreEvents = vi.fn<(parent: string) => void>();
      const groups = [
        pagedGroup("a", 1, [pagedGroup("a-x", 3)]),
        pagedGroup("b", 3, [pagedGroup("b-x", 3)]),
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
            ...pagedGroup("/0:a", 1, [
              {
                ...pagedGroup("/0:a/1:x", 1),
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
