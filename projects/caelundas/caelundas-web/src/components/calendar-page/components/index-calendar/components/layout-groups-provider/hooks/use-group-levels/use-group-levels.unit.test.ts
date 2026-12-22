import { act, renderHook, waitFor } from "@testing-library/react";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  applyPages,
  emptyStore,
} from "./hooks/use-group-level-store/calendar-group-store.utilities";
import { useGroupLevels } from "./use-group-levels";

import type {
  CalendarEventRecord,
  EventPageRead,
  GroupBatchRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../calendar-frame/events-api.types";
import type * as GroupPagesApi from "../../group-pages-api.utilities";
import type {
  GroupLevelsQuery,
  GroupTree,
} from "./hooks/use-group-level-store/calendar-group-tree.types";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

const { findGroupPages, readGroupBatch } = vi.hoisted(() => ({
  findGroupPages: vi.fn<typeof GroupPagesApi.findGroupPages>(),
  readGroupBatch: vi.fn<typeof GroupPagesApi.readGroupBatch>(),
}));

vi.mock(import("../../group-pages-api.utilities"), async (importOriginal) => ({
  ...(await importOriginal()),
  findGroupPages,
  readGroupBatch,
}));

const QUERY: GroupLevelsQuery = { days: ["2026-03-01", "2026-03-31"] };
const A = "/0:a";
const A_X = "/0:a/1:x";
const B = "/0:b";

const EVENTS: EventPageRead = {
  events: [],
  page: { count: 1, limit: 100, page: 1, total: 0 },
};

/**
 * A read the test settles by hand.
 */
function defer<TValue>(): {
  promise: Promise<TValue>;
  reject: (reason: Error) => void;
  resolve: (value: TValue) => void;
} {
  const settle = {
    reject: (_reason: Error): void => {},
    resolve: (_value: TValue): void => {},
  };
  const promise = new Promise<TValue>((resolve, reject) => {
    settle.reject = reject;
    settle.resolve = resolve;
  });

  return { promise, ...settle };
}

/**
 * One page of a level, the empty parent for the top.
 */
function level(
  parent: string,
  nodes: GroupNodeRead[],
  page?: GroupPageRead["page"],
): GroupPageRead {
  return {
    nodes,
    page: page ?? { count: 1, limit: 100, page: 1, total: nodes.length },
    parent,
  };
}

/**
 * One group as the API answers it.
 */
function node(
  id: string,
  hasChildren: boolean,
  events?: EventPageRead,
): GroupNodeRead {
  return {
    count: 1,
    events: events ?? null,
    hasChildren,
    id,
    key: id,
    label: id,
    level: id.split("/").length - 2,
  };
}

/**
 * An event as the API reads it, told apart by its number.
 */
function toRecord(index: number): CalendarEventRecord {
  const at = new Date(Date.UTC(2026, 2, index));

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    id: `event-${String(index)}`,
    name: `Event ${String(index)}`,
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

const EVENT_ONE = toRecord(1);
const EVENT_TWO = toRecord(2);
const PAGE_ONE_OF_TWO = { count: 2, limit: 1, page: 1, total: 2 };
const PAGE_TWO_OF_TWO = { count: 2, limit: 1, page: 2, total: 2 };
const OTHER: GroupLevelsQuery = { days: ["2026-04-01", "2026-04-30"] };
const GROUPED: GroupLevelsQuery = {
  ...QUERY,
  grouping: { levels: [{ field: "month" }] },
};

/**
 * Queues the answers to `readGroupBatch` requests in order.
 */
function serveBatch(...answers: GroupBatchRead[]): void {
  for (const batch of answers) {
    readGroupBatch.mockResolvedValueOnce(batch);
  }
}

/**
 * Queues the answers to `findGroupPages` requests in order.
 */
function servePages(...answers: GroupPageRead[][]): void {
  for (const pages of answers) {
    findGroupPages.mockResolvedValueOnce(pages);
  }
}

/**
 * What a load read: the query, and the levels given, as the loader keeps them.
 */
function tree(query: GroupLevelsQuery, ...levels: GroupPageRead[]): GroupTree {
  const key = JSON.stringify(query);

  return { query, store: applyPages(emptyStore(key), key, levels) };
}

describe(useGroupLevels, () => {
  beforeEach(() => {
    findGroupPages.mockReset();
    readGroupBatch.mockReset();
    readGroupBatch.mockResolvedValue({ events: [], levels: [] });
  });

  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useGroupLevels(null, new Set()));

    expect(result.current).toStrictEqual({
      error: null,
      expandAll: expect.any(Function),
      groups: null,
      loadMore: expect.any(Function),
      loadMoreEvents: expect.any(Function),
      pages: expect.any(Map),
      retry: expect.any(Function),
    });
  });

  it("reads nothing for a layout the load gave no tree", () => {
    const { result } = renderHook(() => useGroupLevels(null, new Set([B])));

    expect(result.current.groups).toBeNull();
    expect(findGroupPages).not.toHaveBeenCalled();
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("draws the groups of a tree with no request", () => {
    const loaded = tree(
      GROUPED,
      level("", [node(A, true), node(B, false)]),
      level(A, [node(A_X, false)]),
    );
    const { result } = renderHook(() => useGroupLevels(loaded, new Set([A])));

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
      A,
      B,
    ]);
    expect(result.current.groups?.[0]?.children?.[0]?.id).toBe(A_X);
    expect(result.current.groups?.[1]?.children).toStrictEqual([]);
    expect(result.current.pages.get("")).toMatchObject({ total: 2 });
    expect(findGroupPages).not.toHaveBeenCalled();
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("replaces the kept levels with those of a new tree, whatever its query", async () => {
    expect.hasAssertions();

    serveBatch({ events: [], levels: [level(A, [node(A_X, false)])] });

    const { rerender, result } = renderHook(
      ({ loaded, open }) => useGroupLevels(loaded, open),
      {
        initialProps: {
          loaded: tree(GROUPED, level("", [node(A, true)])),
          open: new Set<string>(),
        },
      },
    );

    rerender({
      loaded: tree(GROUPED, level("", [node(A, true)])),
      open: new Set([A]),
    });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });
    rerender({
      loaded: tree(OTHER, level("", [node(B, false)])),
      open: new Set([A]),
    });

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([B]);
    expect(result.current.pages.size).toBe(1);
  });

  it("starts over for a new tree of the same query, so a Retry's answer is kept", () => {
    const { rerender, result } = renderHook(
      ({ loaded }) => useGroupLevels(loaded, new Set()),
      { initialProps: { loaded: tree(GROUPED, level("", [node(A, false)])) } },
    );

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([A]);

    rerender({ loaded: tree(GROUPED, level("", [node(B, false)])) });

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([B]);
  });

  it("reads one batched request for a group opened, by the tree's own query, and none for a cached one", async () => {
    expect.hasAssertions();

    serveBatch({ events: [], levels: [level(A, [node(A_X, false)])] });

    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = renderHook(
      ({ open }) => useGroupLevels(loaded, open),
      { initialProps: { open: new Set<string>() } },
    );

    expect(readGroupBatch).not.toHaveBeenCalled();

    rerender({ open: new Set([A]) });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });

    expect(readGroupBatch).toHaveBeenCalledTimes(1);
    expect(readGroupBatch.mock.calls[0]?.[0]).toBe(loaded.query);
    expect(readGroupBatch.mock.calls[0]?.[1]).toStrictEqual({
      events: [],
      levels: [{ page: 1, parent: A }],
    });

    rerender({ open: new Set() });
    rerender({ open: new Set([A]) });

    expect(readGroupBatch).toHaveBeenCalledTimes(1);
  });

  it("reads a group the tree lacks once for each tree, when it was opened while the load ran", async () => {
    expect.hasAssertions();

    serveBatch(
      { events: [], levels: [level(A, [node(A_X, false)])] },
      { events: [], levels: [level(A, [node(A_X, false)])] },
    );

    const first = tree(GROUPED, level("", [node(A, true)]));
    const second = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = renderHook(
      ({ loaded }) => useGroupLevels(loaded, new Set([A])),
      { initialProps: { loaded: first } },
    );

    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });
    rerender({ loaded: second });

    expect(result.current.groups?.[0]?.children).toBeNull();

    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });

    expect(readGroupBatch).toHaveBeenCalledTimes(2);
    expect(
      readGroupBatch.mock.calls.map(([, options]) => options.levels),
    ).toStrictEqual([[{ page: 1, parent: A }], [{ page: 1, parent: A }]]);
  });

  it("reads the events of an open group that has none in one batched read", async () => {
    expect.hasAssertions();

    serveBatch({ events: [{ parent: B, read: EVENTS }], levels: [] });

    const loaded = tree(GROUPED, level("", [node(B, false)]));
    const { result } = renderHook(() => useGroupLevels(loaded, new Set([B])));

    await waitFor(() => {
      expect(result.current.groups?.[0]?.events).toStrictEqual(EVENTS);
    });

    expect(readGroupBatch).toHaveBeenCalledTimes(1);
    expect(readGroupBatch.mock.calls[0]?.[1]).toStrictEqual({
      events: [{ page: 1, parent: B }],
      levels: [],
    });
    expect(findGroupPages).not.toHaveBeenCalled();
  });

  it("reads every level beneath a parent with one call on expand-all", async () => {
    expect.hasAssertions();

    servePages([
      level("", [node(A, true)]),
      level(A, [node(A_X, false, EVENTS)]),
    ]);

    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { result } = renderHook(() => useGroupLevels(loaded, new Set()));

    const opened = await result.current.expandAll("", 2);

    await waitFor(() => {
      expect(result.current.groups?.[0]?.children?.[0]?.events).toStrictEqual(
        EVENTS,
      );
    });

    expect(opened).toStrictEqual([A, A_X]);
    expect(findGroupPages).toHaveBeenCalledTimes(1);
    expect(findGroupPages.mock.calls[0]?.[0]).toBe(loaded.query);
    expect(findGroupPages.mock.calls[0]?.[1]).toMatchObject({
      depth: 2,
      parents: [],
    });
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("keeps the events an expand-all brings to a level already read", async () => {
    expect.hasAssertions();

    servePages([
      level("", [node(A, true)]),
      level(A, [node(A_X, false, EVENTS)]),
    ]);

    const loaded = tree(
      GROUPED,
      level("", [node(A, true)]),
      level(A, [node(A_X, false)]),
    );
    const { result } = renderHook(() => useGroupLevels(loaded, new Set([A])));

    await act(async () => {
      await result.current.expandAll("", 2);
    });

    expect(result.current.groups?.[0]?.children?.[0]?.events).toStrictEqual(
      EVENTS,
    );
  });

  it("drops the open ids a loaded level no longer holds, with no request", async () => {
    expect.hasAssertions();

    const onOpenChange = vi.fn<(open: string[]) => void>();

    const loaded = tree(
      GROUPED,
      level("", [node(A, true)]),
      level(A, [node(A_X, false, EVENTS)]),
    );

    renderHook(() =>
      useGroupLevels(
        loaded,
        new Set(["/0:a/1:gone", "/0:gone", A]),
        onOpenChange,
      ),
    );

    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    expect(onOpenChange).toHaveBeenCalledWith([A]);
    expect(findGroupPages).not.toHaveBeenCalled();
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("prunes once for each tree", async () => {
    expect.hasAssertions();

    const onOpenChange = vi.fn<(open: string[]) => void>();
    const loaded = tree(GROUPED, level("", [node(A, false)]));
    const { rerender } = renderHook(
      ({ open }) => useGroupLevels(loaded, open, onOpenChange),
      { initialProps: { open: new Set(["/0:gone"]) } },
    );

    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });
    rerender({ open: new Set(["/0:gone", "/0:other"]) });
    rerender({ open: new Set(["/0:gone", "/0:other"]) });

    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("keeps open ids under a level that holds more pages than it shows", () => {
    const onOpenChange = vi.fn<(open: string[]) => void>();

    readGroupBatch.mockResolvedValue({
      events: [],
      levels: [level("/0:later", [])],
    });
    const loaded = tree(
      GROUPED,
      level("", [node(A, true)], { count: 2, limit: 1, page: 1, total: 2 }),
    );

    renderHook(() =>
      useGroupLevels(loaded, new Set(["/0:later"]), onOpenChange),
    );

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("reads the next page of a level and appends it", async () => {
    expect.hasAssertions();

    servePages([
      level("", [node(B, false)], { count: 2, limit: 1, page: 2, total: 2 }),
    ]);

    const loaded = tree(
      GROUPED,
      level("", [node(A, false)], { count: 2, limit: 1, page: 1, total: 2 }),
    );
    const { result } = renderHook(() => useGroupLevels(loaded, new Set()));

    await result.current.loadMore("");
    await waitFor(() => {
      expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
        A,
        B,
      ]);
    });

    expect(result.current.pages.get("")).toMatchObject({ page: 2, total: 2 });

    await result.current.loadMore("");

    expect(findGroupPages).toHaveBeenCalledTimes(1);
  });

  it("keeps the first page when the next page is asked for twice", async () => {
    expect.hasAssertions();

    const second = defer<GroupPageRead[]>();

    findGroupPages.mockReturnValueOnce(second.promise);

    const loaded = tree(
      GROUPED,
      level("", [node(A, false)], { count: 3, limit: 1, page: 1, total: 3 }),
    );
    const { result } = renderHook(() => useGroupLevels(loaded, new Set()));

    await act(async () => {
      const first = result.current.loadMore("");
      const again = result.current.loadMore("");

      second.resolve([
        level("", [node(B, false)], { count: 3, limit: 1, page: 2, total: 3 }),
      ]);
      await Promise.all([first, again]);
    });

    expect(findGroupPages).toHaveBeenCalledTimes(1);
    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
      A,
      B,
    ]);
  });

  it("reports a failed read of an open group, and reads it again on retry", async () => {
    expect.hasAssertions();

    readGroupBatch.mockRejectedValueOnce(new Error("no api"));
    serveBatch({ events: [], levels: [level(A, [node(A_X, false)])] });

    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { result } = renderHook(() => useGroupLevels(loaded, new Set([A])));

    await waitFor(() => {
      expect(result.current.error?.message).toBe("no api");
    });

    expect(result.current.groups).toHaveLength(1);

    let retried: string[] = [];

    act(() => {
      retried = result.current.retry();
    });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });

    expect(retried).toStrictEqual([A]);
    expect(result.current.error).toBeNull();
    expect(readGroupBatch).toHaveBeenCalledTimes(2);
  });

  it("shows no error of a tree it has left", async () => {
    expect.hasAssertions();

    readGroupBatch.mockRejectedValueOnce(new Error("old"));

    const { rerender, result } = renderHook(
      ({ loaded }) => useGroupLevels(loaded, new Set([A])),
      { initialProps: { loaded: tree(GROUPED, level("", [node(A, true)])) } },
    );

    await waitFor(() => {
      expect(result.current.error?.message).toBe("old");
    });
    rerender({
      loaded: tree(OTHER, level("", [node(B, false)]), level(A, [])),
    });

    expect(result.current.error).toBeNull();
  });

  it("ignores an answer that arrives after a later tree", async () => {
    expect.hasAssertions();

    const late = defer<GroupBatchRead>();

    readGroupBatch.mockReturnValueOnce(late.promise);

    const { rerender, result } = renderHook(
      ({ loaded }) => useGroupLevels(loaded, new Set([A])),
      { initialProps: { loaded: tree(GROUPED, level("", [node(A, true)])) } },
    );

    rerender({
      loaded: tree(OTHER, level("", [node(B, false)]), level(A, [])),
    });
    await act(async () => {
      late.resolve({ events: [], levels: [level(A, [node(A_X, false)])] });
      await late.promise;
    });

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([B]);
    expect(result.current.pages.has(A)).toBe(true);
    expect(result.current.pages.get(A)?.total).toBe(0);
  });

  it("ignores a failure that arrives after a later tree", async () => {
    expect.hasAssertions();

    const late = defer<GroupBatchRead>();

    readGroupBatch.mockReturnValueOnce(late.promise);

    const { rerender, result } = renderHook(
      ({ loaded }) => useGroupLevels(loaded, new Set([A])),
      { initialProps: { loaded: tree(GROUPED, level("", [node(A, true)])) } },
    );

    rerender({
      loaded: tree(OTHER, level("", [node(B, false)]), level(A, [])),
    });
    await act(async () => {
      late.reject(new Error("late"));
      await late.promise.catch(() => {});
    });

    expect(result.current.error).toBeNull();
  });

  it("reads the next page of a group's events and appends it", async () => {
    expect.hasAssertions();

    const first = { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO };
    const second = { ...EVENTS, events: [EVENT_TWO], page: PAGE_TWO_OF_TWO };

    serveBatch(
      { events: [{ parent: B, read: first }], levels: [] },
      { events: [{ parent: B, read: second }], levels: [] },
    );

    const loaded = tree(GROUPED, level("", [node(B, false)]));
    const { result } = renderHook(() => useGroupLevels(loaded, new Set([B])));

    await waitFor(() => {
      expect(result.current.groups?.[0]?.events?.events).toHaveLength(1);
    });
    await act(async () => {
      await Promise.all([
        result.current.loadMoreEvents(B),
        result.current.loadMoreEvents(B),
      ]);
    });

    expect(readGroupBatch).toHaveBeenCalledTimes(2);
    expect(readGroupBatch.mock.calls[1]?.[1]).toStrictEqual({
      events: [{ page: 2, parent: B }],
      levels: [],
    });
    expect(result.current.groups?.[0]?.events?.events).toStrictEqual([
      EVENT_ONE,
      EVENT_TWO,
    ]);
    expect(result.current.groups?.[0]?.events?.page.page).toBe(2);
  });

  it("ignores expandAll and loadMoreEvents failures after a later tree arrives", async () => {
    expect.hasAssertions();

    const lateExpand = defer<GroupPageRead[]>();
    const lateEvents = defer<GroupBatchRead>();

    findGroupPages.mockReturnValueOnce(lateExpand.promise);
    readGroupBatch
      .mockResolvedValueOnce({
        events: [
          {
            parent: B,
            read: { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO },
          },
        ],
        levels: [],
      })
      .mockReturnValueOnce(lateEvents.promise);

    const { rerender, result } = renderHook(
      ({ loaded }) => useGroupLevels(loaded, new Set([B])),
      { initialProps: { loaded: tree(GROUPED, level("", [node(B, false)])) } },
    );

    await waitFor(() => {
      expect(result.current.groups?.[0]?.events?.events).toHaveLength(1);
    });

    const expanding = result.current.expandAll("", 1);
    const loadingMore = result.current.loadMoreEvents(B);

    rerender({ loaded: tree(OTHER, level("", [node(A, false)])) });

    await act(async () => {
      lateExpand.reject(new Error("stale expand"));
      lateEvents.reject(new Error("stale events"));
      await Promise.all([expanding, loadingMore]);
    });

    expect(result.current.error).toBeNull();
  });

  it("reports a failed loadMoreEvents on the current tree and returns empty expandAll without a tree", async () => {
    expect.hasAssertions();

    const { result: empty } = renderHook(() => useGroupLevels(null, new Set()));

    await expect(empty.current.expandAll("", 1)).resolves.toStrictEqual([]);
    await expect(empty.current.loadMoreEvents(B)).resolves.toBeUndefined();

    readGroupBatch
      .mockResolvedValueOnce({
        events: [
          {
            parent: B,
            read: { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO },
          },
        ],
        levels: [],
      })
      .mockResolvedValueOnce({ events: [], levels: [] })
      .mockRejectedValueOnce(new Error("events page failed"));

    const loaded = tree(GROUPED, level("", [node(B, false)]));
    const { result } = renderHook(() => useGroupLevels(loaded, new Set([B])));

    await waitFor(() => {
      expect(result.current.groups?.[0]?.events?.events).toHaveLength(1);
    });
    await act(async () => {
      await result.current.loadMoreEvents(B);
    });
    await act(async () => {
      await result.current.loadMoreEvents(B);
    });

    expect(result.current.error?.message).toBe("events page failed");
  });

  it("retries a failed mixed open batch via readOpen and populates both child levels and leaf events", async () => {
    expect.hasAssertions();

    const twoLevels: GroupLevelsQuery = {
      ...QUERY,
      grouping: { levels: [{ field: "tag:body" }, { field: "tag:sign" }] },
    };
    const B_Y = "/0:b/1:y";

    readGroupBatch
      .mockRejectedValueOnce(new Error("mixed blip"))
      .mockResolvedValueOnce({
        events: [
          {
            parent: B_Y,
            read: { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO },
          },
        ],
        levels: [level(A, [node(A_X, false)])],
      });

    const loaded = tree(
      twoLevels,
      level("", [node(A, true), node(B, true)]),
      level(B, [node(B_Y, false)]),
    );
    const { result } = renderHook(() =>
      useGroupLevels(loaded, new Set([A, B, B_Y])),
    );

    await waitFor(() => {
      expect(result.current.error?.message).toBe("mixed blip");
    });

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });

    expect(findGroupPages).not.toHaveBeenCalled();
    expect(readGroupBatch).toHaveBeenCalledTimes(2);
    expect(readGroupBatch.mock.calls[1]?.[1]).toStrictEqual({
      events: [{ page: 1, parent: B_Y }],
      levels: [{ page: 1, parent: A }],
    });
    expect(result.current.groups?.[0]?.children?.[0]?.id).toBe(A_X);
    expect(
      result.current.groups?.[1]?.children?.[0]?.events?.events,
    ).toStrictEqual([EVENT_ONE]);
  });
});
