import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useGroupLevels } from "./use-group-levels";

import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type * as EventsApi from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import type * as GroupPagesApi from "../../../components/querying/query-bar/components/query-data/components/data-api/group-pages-api.utilities";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { GroupLevelsQuery } from "./use-group-levels.types";

const { findEventPage, findGroupPages } = vi.hoisted(() => ({
  findEventPage: vi.fn<typeof EventsApi.findEventPage>(),
  findGroupPages: vi.fn<typeof GroupPagesApi.findGroupPages>(),
}));

vi.mock(
  import("../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities"),
  async (importOriginal) => ({ ...(await importOriginal()), findEventPage }),
);

vi.mock(
  import("../../../components/querying/query-bar/components/query-data/components/data-api/group-pages-api.utilities"),
  async (importOriginal) => ({ ...(await importOriginal()), findGroupPages }),
);

const QUERY: GroupLevelsQuery = { days: ["2026-03-01", "2026-03-31"] };
const A = "/0:a";
const A_X = "/0:a/1:x";
const B = "/0:b";

const EVENTS: EventPageRead = {
  events: [],
  groupOrder: [],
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
    groups: [],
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
 * Queues the answers to the requests, one list of pages for each, in the order they are sent.
 */
function serve(...answers: GroupPageRead[][]): void {
  for (const pages of answers) {
    findGroupPages.mockResolvedValueOnce(pages);
  }
}

describe(useGroupLevels, () => {
  beforeEach(() => {
    findEventPage.mockReset();
    findGroupPages.mockReset();
    findEventPage.mockResolvedValue(EVENTS);
  });

  it("returns its result", () => {
    serve([]);

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set()));

    expect(result.current).toStrictEqual({
      error: null,
      expandAll: expect.any(Function),
      groups: null,
      isLoading: true,
      loadMore: expect.any(Function),
      loadMoreEvents: expect.any(Function),
      pages: expect.any(Map),
      retry: expect.any(Function),
    });
  });

  it("is not loading, and reads nothing, while the query is disabled", () => {
    const { result } = renderHook(() =>
      useGroupLevels({ ...QUERY, disabled: true }, new Set()),
    );

    expect(result.current.isLoading).toBe(false);
    expect(findGroupPages).not.toHaveBeenCalled();
  });

  it("reads the top level alone when nothing is open", async () => {
    expect.hasAssertions();

    serve([level("", [node(A, true), node(B, false)])]);

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set()));

    await waitFor(() => {
      expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
        A,
        B,
      ]);
    });

    expect(findGroupPages).toHaveBeenCalledTimes(1);
    expect(findGroupPages.mock.calls[0]?.[1]).toMatchObject({
      depth: 1,
      parents: [],
    });
    expect(result.current.groups?.[0]?.children).toBeNull();
    expect(result.current.groups?.[1]?.children).toStrictEqual([]);
  });

  it("reads the top level and every open group's children together on load", async () => {
    expect.hasAssertions();

    serve([level("", [node(A, true)])], [level(A, [node(A_X, false)])]);

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set([A])));

    await waitFor(() => {
      expect(result.current.groups?.[0]?.children?.[0]?.id).toBe(A_X);
    });

    // The API reads the top level only without parents: two requests, sent together.
    expect(findGroupPages).toHaveBeenCalledTimes(2);
    expect(
      findGroupPages.mock.calls.map(([, options]) => options.parents),
    ).toStrictEqual([[], [A]]);
  });

  it("reads one request for a newly opened group and none for a cached one", async () => {
    expect.hasAssertions();

    serve([level("", [node(A, true)])], [level(A, [node(A_X, false)])]);

    const { rerender, result } = renderHook(
      ({ open }) => useGroupLevels(QUERY, open),
      { initialProps: { open: new Set<string>() } },
    );

    await waitFor(() => {
      expect(result.current.groups).not.toBeNull();
    });
    rerender({ open: new Set([A]) });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });

    expect(findGroupPages).toHaveBeenCalledTimes(2);

    rerender({ open: new Set() });
    rerender({ open: new Set([A]) });

    expect(findGroupPages).toHaveBeenCalledTimes(2);
  });

  it("reads the events of an open group that has no children", async () => {
    expect.hasAssertions();

    serve([level("", [node(B, false)])], [level(B, [])]);

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set([B])));

    await waitFor(() => {
      expect(result.current.groups?.[0]?.events).toStrictEqual(EVENTS);
    });

    expect(findEventPage).toHaveBeenCalledTimes(1);
    expect(findEventPage.mock.calls[0]?.[0]).toMatchObject({ parent: B });
  });

  it("reads every level beneath a parent with one request on expand-all", async () => {
    expect.hasAssertions();

    serve(
      [level("", [node(A, true)])],
      [level("", [node(A, true)]), level(A, [node(A_X, false, EVENTS)])],
    );

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set()));

    await waitFor(() => {
      expect(result.current.groups).not.toBeNull();
    });

    const opened = await result.current.expandAll("", 2);

    await waitFor(() => {
      expect(result.current.groups?.[0]?.children?.[0]?.events).toStrictEqual(
        EVENTS,
      );
    });

    expect(opened).toStrictEqual([A, A_X]);
    expect(findGroupPages).toHaveBeenCalledTimes(2);
    expect(findGroupPages.mock.calls[1]?.[1]).toMatchObject({
      depth: 2,
      parents: [],
    });
    expect(findEventPage).not.toHaveBeenCalled();
  });

  it("reads again when the query changes", async () => {
    expect.hasAssertions();

    serve([level("", [node(A, true)])], [level("", [node(A, true)])]);

    const { rerender, result } = renderHook(
      ({ query }) => useGroupLevels(query, new Set()),
      { initialProps: { query: QUERY } },
    );

    await waitFor(() => {
      expect(result.current.groups).not.toBeNull();
    });
    rerender({ query: { ...QUERY, days: ["2026-04-01", "2026-04-30"] } });

    await waitFor(() => {
      expect(findGroupPages).toHaveBeenCalledTimes(2);
    });
  });

  it("drops the open ids a loaded parent no longer holds", async () => {
    expect.hasAssertions();

    const onOpenChange = vi.fn<(open: string[]) => void>();

    serve(
      [level("", [node(A, true)])],
      [
        level(A, [node(A_X, false)]),
        level("/0:a/1:gone", []),
        level("/0:gone", []),
      ],
    );
    renderHook(() =>
      useGroupLevels(
        QUERY,
        new Set(["/0:a/1:gone", "/0:gone", A]),
        onOpenChange,
      ),
    );

    await waitFor(() => {
      expect(onOpenChange.mock.calls.length).toBeGreaterThan(0);
    });

    expect(onOpenChange.mock.calls.at(-1)?.[0]).toStrictEqual([A]);
  });

  it("keeps open ids under a level that holds more pages than it shows", async () => {
    expect.hasAssertions();

    const onOpenChange = vi.fn<(open: string[]) => void>();

    findGroupPages.mockResolvedValue([
      level("", [node(A, true)], { count: 2, limit: 1, page: 1, total: 2 }),
    ]);
    const { result } = renderHook(() =>
      useGroupLevels(QUERY, new Set(["/0:later"]), onOpenChange),
    );

    await waitFor(() => {
      expect(result.current.groups).not.toBeNull();
    });

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("reads the next page of a level and appends it", async () => {
    expect.hasAssertions();

    serve(
      [level("", [node(A, false)], { count: 2, limit: 1, page: 1, total: 2 })],
      [level("", [node(B, false)], { count: 2, limit: 1, page: 2, total: 2 })],
    );

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set()));

    await waitFor(() => {
      expect(result.current.groups).toHaveLength(1);
    });
    await result.current.loadMore("");
    await waitFor(() => {
      expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
        A,
        B,
      ]);
    });

    expect(result.current.pages.get("")).toMatchObject({ page: 2, total: 2 });

    await result.current.loadMore("");

    expect(findGroupPages).toHaveBeenCalledTimes(2);
  });

  it("reports a failed read", async () => {
    expect.hasAssertions();

    findGroupPages.mockRejectedValue(new Error("no api"));

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set()));

    await waitFor(() => {
      expect(result.current.error?.message).toBe("no api");
    });

    expect(result.current.isLoading).toBe(false);
    expect(findGroupPages).toHaveBeenCalledTimes(1);
  });

  it("reads again when the query returns to an earlier one", async () => {
    expect.hasAssertions();

    serve(
      [level("", [node(A, true)])],
      [level("", [node(B, false)])],
      [level("", [node(A, true)])],
    );

    const { rerender, result } = renderHook(
      ({ query }) => useGroupLevels(query, new Set()),
      { initialProps: { query: QUERY } },
    );

    await waitFor(() => {
      expect(result.current.groups?.[0]?.id).toBe(A);
    });
    rerender({ query: OTHER });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.id).toBe(B);
    });
    rerender({ query: QUERY });

    expect(result.current.groups).toBeNull();

    await waitFor(() => {
      expect(result.current.groups?.[0]?.id).toBe(A);
    });

    expect(findGroupPages).toHaveBeenCalledTimes(3);
  });

  it("drops the levels of the query it left", async () => {
    expect.hasAssertions();

    serve([level("", [node(A, true)])], [level("", [node(B, false)])]);

    const { rerender, result } = renderHook(
      ({ query }) => useGroupLevels(query, new Set()),
      { initialProps: { query: QUERY } },
    );

    await waitFor(() => {
      expect(result.current.groups).not.toBeNull();
    });
    rerender({ query: OTHER });

    expect(result.current.groups).toBeNull();
    expect(result.current.pages.size).toBe(0);

    await waitFor(() => {
      expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
        B,
      ]);
    });
  });

  it("ignores an answer that arrives after a newer query", async () => {
    expect.hasAssertions();

    const late = defer<GroupPageRead[]>();

    findGroupPages.mockReturnValueOnce(late.promise);
    serve([level("", [node(B, false)])]);

    const { rerender, result } = renderHook(
      ({ query }) => useGroupLevels(query, new Set()),
      { initialProps: { query: QUERY } },
    );

    rerender({ query: OTHER });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.id).toBe(B);
    });
    await act(async () => {
      late.resolve([level("", [node(A, true)])]);
      await late.promise;
    });

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([B]);
  });

  it("keeps the first page when the next page is asked for twice", async () => {
    expect.hasAssertions();

    const second = defer<GroupPageRead[]>();

    serve([
      level("", [node(A, false)], { count: 3, limit: 1, page: 1, total: 3 }),
    ]);
    findGroupPages.mockReturnValueOnce(second.promise);

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set()));

    await waitFor(() => {
      expect(result.current.groups).toHaveLength(1);
    });

    await act(async () => {
      const first = result.current.loadMore("");
      const again = result.current.loadMore("");

      second.resolve([
        level("", [node(B, false)], { count: 3, limit: 1, page: 2, total: 3 }),
      ]);
      await Promise.all([first, again]);
    });

    expect(findGroupPages).toHaveBeenCalledTimes(2);
    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
      A,
      B,
    ]);
  });

  it("keeps the events an expand-all brings to a level already read", async () => {
    expect.hasAssertions();

    serve(
      [level("", [node(A, true)])],
      [level(A, [node(A_X, false)])],
      [level("", [node(A, true)]), level(A, [node(A_X, false, EVENTS)])],
    );

    const { result } = renderHook(() => useGroupLevels(QUERY, new Set([A])));

    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });
    await act(async () => {
      await result.current.expandAll("", 2);
    });

    expect(result.current.groups?.[0]?.children?.[0]?.events).toStrictEqual(
      EVENTS,
    );
  });

  it("shows no error of a query it has left", async () => {
    expect.hasAssertions();

    findGroupPages.mockRejectedValueOnce(new Error("old"));
    serve([level("", [node(B, false)])]);

    const { rerender, result } = renderHook(
      ({ query }) => useGroupLevels(query, new Set()),
      { initialProps: { query: QUERY } },
    );

    await waitFor(() => {
      expect(result.current.error?.message).toBe("old");
    });
    rerender({ query: OTHER });

    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.groups).not.toBeNull();
    });
  });

  it("ignores a failure that arrives after a newer query", async () => {
    expect.hasAssertions();

    const late = defer<GroupPageRead[]>();

    findGroupPages.mockReturnValueOnce(late.promise);
    serve([level("", [node(B, false)])]);

    const { rerender, result } = renderHook(
      ({ query }) => useGroupLevels(query, new Set()),
      { initialProps: { query: QUERY } },
    );

    rerender({ query: OTHER });
    await waitFor(() => {
      expect(result.current.groups).not.toBeNull();
    });
    await act(async () => {
      late.reject(new Error("late"));
      await late.promise.catch(() => {});
    });

    expect(result.current.error).toBeNull();
  });

  it("reads the events of an open last-level group in the first wave", async () => {
    expect.hasAssertions();

    const top = defer<GroupPageRead[]>();

    findGroupPages.mockReturnValueOnce(top.promise);

    renderHook(() => useGroupLevels(GROUPED, new Set([B])));

    await waitFor(() => {
      expect(findEventPage).toHaveBeenCalledTimes(1);
    });

    expect(findEventPage.mock.calls[0]?.[0]).toMatchObject({ parent: B });
    expect(findGroupPages).toHaveBeenCalledTimes(1);
    expect(findGroupPages.mock.calls[0]?.[1]).toMatchObject({ parents: [] });
  });

  it("reads the page of the top level the query names", async () => {
    expect.hasAssertions();

    serve([
      level("", [node(A, false)], { count: 3, limit: 1, page: 3, total: 3 }),
    ]);

    const { result } = renderHook(() =>
      useGroupLevels({ ...QUERY, page: 3, pageSize: 1 }, new Set()),
    );

    await waitFor(() => {
      expect(result.current.groups).toHaveLength(1);
    });

    expect(findGroupPages.mock.calls[0]?.[1]).toMatchObject({
      page: { limit: 1, page: 3 },
      parents: [],
    });
  });

  it("reads nothing for a disabled query", () => {
    const { result } = renderHook(() =>
      useGroupLevels({ ...GROUPED, disabled: true }, new Set([B])),
    );

    expect(findGroupPages).not.toHaveBeenCalled();
    expect(findEventPage).not.toHaveBeenCalled();
    expect(result.current.groups).toBeNull();
  });

  it("reads the next page of a group's events and appends it", async () => {
    expect.hasAssertions();

    const first = { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO };
    const second = { ...EVENTS, events: [EVENT_TWO], page: PAGE_TWO_OF_TWO };

    serve([level("", [node(B, false)])]);
    findEventPage.mockResolvedValueOnce(first).mockResolvedValueOnce(second);

    const { result } = renderHook(() => useGroupLevels(GROUPED, new Set([B])));

    await waitFor(() => {
      expect(result.current.groups?.[0]?.events?.events).toHaveLength(1);
    });
    await act(async () => {
      await Promise.all([
        result.current.loadMoreEvents(B),
        result.current.loadMoreEvents(B),
      ]);
    });

    expect(findEventPage).toHaveBeenCalledTimes(2);
    expect(findEventPage.mock.calls[1]?.[0]).toMatchObject({
      page: { page: 2 },
      parent: B,
    });
    expect(result.current.groups?.[0]?.events?.events).toStrictEqual([
      EVENT_ONE,
      EVENT_TWO,
    ]);
    expect(result.current.groups?.[0]?.events?.page.page).toBe(2);
  });
});
