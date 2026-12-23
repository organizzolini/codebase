import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutPaging } from "./use-layout-paging";

import type { LoadedGroup } from "../../../../../../../../../calendar-frame/events-api.types";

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
            page: { count, limit: 1, page: 1, total: count },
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
          ["", { count: 2, limit: 1, page: 1, total: 2 }],
          ["/0:a", { count: 1, limit: 1, page: 1, total: 1 }],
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
        pages: new Map([["", { count: 1, limit: 1, page: 1, total: 2 }]]),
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
          ["/0:a", { count: 2, limit: 1, page: 1, total: 2 }],
          ["/0:b", { count: 2, limit: 1, page: 1, total: 2 }],
        ]),
      });
    });

    expect(loadMore).toHaveBeenCalledExactlyOnceWith("/0:b");
    expect(loadMoreEvents).toHaveBeenCalledExactlyOnceWith("/0:b");
  });
});
