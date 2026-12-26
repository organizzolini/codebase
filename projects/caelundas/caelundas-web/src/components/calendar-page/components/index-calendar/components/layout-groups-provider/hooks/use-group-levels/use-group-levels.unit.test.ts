import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../../../../../testing/api/query-client";
import {
  A,
  A_X,
  B,
  B_X,
  defer,
  EVENT_ONE,
  EVENT_TWO,
  EVENTS,
  GROUPED,
  level,
  node,
  OTHER,
  PAGE_ONE_OF_TWO,
  PAGE_TWO_OF_TWO,
  tree,
} from "../../../../../../../../../testing/calendar/calendar-api/calendar-group-levels";

import {
  emptyStore,
  mergeEvents,
  mergePages,
} from "./hooks/use-group-level-store/calendar-group-store.utilities";
import { useGroupLevels } from "./use-group-levels";

import type {
  EventPageRead,
  GroupBatchRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../calendar-frame/events-api.types";
import type * as GroupPagesApi from "../../group-pages-api.utilities";
import type {
  GroupLevelsStore,
  GroupTree,
} from "./hooks/use-group-level-store/calendar-group-tree.types";
import type * as GroupPageWalk from "./hooks/use-group-page-walk/use-group-page-walk";
import type { UseGroupLevelsResult } from "./use-group-levels.types";

vi.hoisted(() => {
  vi.resetModules();
});

const { findGroupPages, readGroupBatch } = vi.hoisted(() => ({
  findGroupPages:
    vi.fn<
      ReturnType<typeof GroupPageWalk.useGroupPageWalk>["findGroupPages"]
    >(),
  readGroupBatch: vi.fn<typeof GroupPagesApi.readGroupBatch>(),
}));

vi.mock(import("../../group-pages-api.utilities"), async (importOriginal) => ({
  ...(await importOriginal()),
  readGroupBatch,
}));

vi.mock(
  import("./hooks/use-group-page-walk/use-group-page-walk"),
  async (importOriginal) => {
    const { useGroupPageWalk } = await importOriginal();

    return {
      useGroupPageWalk: () => ({ ...useGroupPageWalk(), findGroupPages }),
    };
  },
);

const TWO_PAGES = { count: 2, page: 1, size: 1, total: 2 };
const SECOND_PAGE = { count: 2, page: 2, size: 1, total: 2 };

/** What the API answers, by parent and page: `/0:a@1`. */
const answers = new Map<string, GroupBatchRead>();
/** The pages whose next read fails. */
const failing = new Set<string>();

/** Draws the hook, its tree and open ids changeable. */
function draw(
  loaded: GroupTree | null,
  open: string[] = [],
  onOpenChange?: (ids: string[]) => void,
): ReturnType<
  typeof renderHook<
    ReturnType<typeof useGroupLevels>,
    { loaded: GroupTree | null; open: string[] }
  >
> {
  return renderHook(
    (properties) =>
      useGroupLevels(properties.loaded, new Set(properties.open), onOpenChange),
    { initialProps: { loaded, open }, wrapper: createQueryWrapper() },
  );
}

/** What the hook draws of these levels, with nothing open. */
function drawStore(store: GroupLevelsStore): UseGroupLevelsResult {
  return draw({ query: tree(GROUPED, level("", [])).query, store }).result
    .current;
}

/** The pages sent, in order. */
function listSent(): string[] {
  return readGroupBatch.mock.calls.map((call) => {
    const [target] = [...call[2].events, ...call[2].levels];

    return `${String(target?.parent)}@${String(target?.page)}`;
  });
}

/** Answers a parent's page of groups. */
function serveLevel(...pages: GroupBatchRead["levels"]): void {
  for (const read of pages) {
    answers.set(`${read.parent}@${String(read.page.page)}`, {
      events: [],
      levels: [read],
    });
  }
}

const NO_EVENTS: EventPageRead = {
  events: [],
  page: { count: 1, page: 1, size: 100, total: 0 },
};

/**
 * One group as the API answers it.
 */
function groupNode(
  id: string,
  hasChildren: boolean,
  events = false,
): GroupNodeRead {
  return {
    count: 1,
    events: events ? NO_EVENTS : null,
    hasChildren,
    id,
    key: id,
    label: id,
    level: 0,
  };
}

/**
 * One page of a level that holds every group it has.
 */
function levelRead(parent: string, nodes: GroupNodeRead[]): GroupPageRead {
  return {
    nodes,
    page: { count: 1, page: 1, size: 100, total: nodes.length },
    parent,
  };
}

describe(useGroupLevels, () => {
  beforeEach(() => {
    answers.clear();
    failing.clear();
    findGroupPages.mockReset();
    readGroupBatch.mockReset();
    readGroupBatch.mockImplementation(
      async (_client, _query, { events, levels }) => {
        await Promise.resolve();
        const [target] = [...events, ...levels];
        const key = `${String(target?.parent)}@${String(target?.page)}`;

        if (failing.delete(key)) {
          throw new Error(`no ${key}`);
        }

        return answers.get(key) ?? { events: [], levels: [] };
      },
    );
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useGroupLevels(null, new Set()), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current).toStrictEqual({
      error: null,
      expandAll: expect.any(Function),
      failed: new Set<string>(),
      groups: null,
      loadMore: expect.any(Function),
      loadMoreEvents: expect.any(Function),
      pages: expect.any(Map),
      retry: expect.any(Function),
    });
  });

  it("reads nothing for a layout the load gave no tree", async () => {
    const { result } = draw(null, [B]);

    expect(result.current.groups).toBeNull();
    await expect(
      result.current.expandAll(1, new AbortController().signal),
    ).resolves.toStrictEqual([]);
    expect(findGroupPages).not.toHaveBeenCalled();
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("draws the groups of a tree with no request", () => {
    const loaded = tree(
      GROUPED,
      level("", [node(A, true), node(B, false)]),
      level(A, [node(A_X, false)]),
    );
    const { result } = draw(loaded, [A]);

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
      A,
      B,
    ]);
    expect(result.current.groups?.[0]?.children?.[0]?.id).toBe(A_X);
    expect(result.current.groups?.[1]?.children).toStrictEqual([]);
    expect(result.current.pages.get("")).toMatchObject({ total: 2 });
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("draws a new tree's groups, whatever its query", () => {
    const { rerender, result } = draw(
      tree(GROUPED, level("", [node(A, false)])),
    );

    rerender({ loaded: tree(GROUPED, level("", [node(B, false)])), open: [] });

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([B]);

    rerender({ loaded: tree(OTHER, level("", [node(A, false)])), open: [] });

    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([A]);
    expect(result.current.pages.size).toBe(1);
  });

  it("reads a group opened once, by the tree's query, and none when opened again", async () => {
    expect.hasAssertions();

    serveLevel(level(A, [node(A_X, false)]));
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = draw(loaded);

    expect(readGroupBatch).not.toHaveBeenCalled();

    rerender({ loaded, open: [A] });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });
    rerender({ loaded, open: [] });

    // A closed group keeps what it read.
    expect(result.current.groups?.[0]?.children).toHaveLength(1);

    rerender({ loaded, open: [A] });

    expect(readGroupBatch.mock.calls.map((call) => call[1])).toStrictEqual([
      loaded.query,
    ]);
  });

  it("draws a group read since another tree of its query loaded, with no request", async () => {
    expect.hasAssertions();

    serveLevel(level(A, [node(A_X, false)]));
    const { rerender, result } = draw(
      tree(GROUPED, level("", [node(A, true)])),
      [A],
    );

    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });
    rerender({
      loaded: tree(GROUPED, level("", [node(A, true)])),
      open: [A],
    });

    expect(result.current.groups?.[0]?.children).toHaveLength(1);
    expect(listSent()).toStrictEqual([`${A}@1`]);
  });

  it("reads each open group apart, so opening another sends only its read", async () => {
    expect.hasAssertions();

    const loaded = tree(GROUPED, level("", [node(A, true), node(B, false)]));
    answers.set(`${B}@1`, {
      events: [{ parent: B, read: EVENTS }],
      levels: [],
    });
    serveLevel(level(A, [node(A_X, false)]));
    const { rerender, result } = draw(loaded, [B]);

    await waitFor(() => {
      expect(result.current.groups?.[1]?.events).toStrictEqual(EVENTS);
    });
    rerender({ loaded, open: [B, A] });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });

    expect(listSent()).toStrictEqual([`${B}@1`, `${A}@1`]);
  });

  it("stops the read of a group closed before it answers", async () => {
    expect.hasAssertions();

    const late = defer<GroupBatchRead>();
    let sent: AbortSignal | undefined;
    readGroupBatch.mockImplementation(async (_client, _query, { signal }) => {
      sent = signal;

      return await late.promise;
    });
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = draw(loaded, [A]);

    await waitFor(() => {
      expect(sent).toBeDefined();
    });
    rerender({ loaded, open: [] });

    await waitFor(() => {
      expect(sent?.aborted).toBe(true);
    });
    expect(result.current.groups?.[0]?.children).toBeNull();
  });

  it("reads every level beneath the top at once on expand-all, and none again for the groups it opens", async () => {
    expect.hasAssertions();

    findGroupPages.mockResolvedValueOnce([
      level("", [node(A, true)]),
      level(A, [node(A_X, false, EVENTS)]),
    ]);
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = draw(loaded);

    const opened = await act(async () =>
      result.current.expandAll(2, new AbortController().signal),
    );
    rerender({ loaded, open: opened });

    expect(opened).toStrictEqual([A, A_X]);
    expect(result.current.groups?.[0]?.children?.[0]?.events).toStrictEqual(
      EVENTS,
    );
    expect(findGroupPages.mock.calls[0]?.[1]).toBe(loaded.query);
    expect(findGroupPages.mock.calls[0]?.[2]).toMatchObject({
      depth: 2,
      parents: [],
    });
    expect(listSent()).not.toContain(`${A}@1`);
  });

  it("draws what an expand-all read beneath groups left closed", async () => {
    expect.hasAssertions();

    findGroupPages.mockResolvedValueOnce([
      level(A, [node(A_X, false)]),
      level(B, [node(B_X, false)]),
    ]);
    const { result } = draw(
      tree(GROUPED, level("", [node(A, true), node(B, true)])),
    );

    await act(async () => {
      await result.current.expandAll(2, new AbortController().signal);
    });

    expect(
      result.current.groups?.map((group) =>
        group.children?.map((child) => child.id),
      ),
    ).toStrictEqual([[A_X], [B_X]]);
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("shows an expand-all's failure, and reads it again on retry", async () => {
    expect.hasAssertions();

    findGroupPages.mockRejectedValueOnce(new Error("no api"));
    findGroupPages.mockResolvedValueOnce([]);
    const { result } = draw(tree(GROUPED, level("", [node(A, true)])));

    await act(async () => {
      await result.current.expandAll(2, new AbortController().signal);
    });
    await waitFor(() => {
      expect(result.current.error?.message).toBe("no api");
    });
    act(() => {
      result.current.retry();
    });
    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });

    expect(findGroupPages).toHaveBeenCalledTimes(2);
  });

  it("shows no error of an expand-all stopped, or of a query left", async () => {
    expect.hasAssertions();

    const stopped = new AbortController();
    stopped.abort();
    findGroupPages.mockRejectedValue(new Error("no api"));
    const { rerender, result } = draw(
      tree(GROUPED, level("", [node(A, true)])),
    );

    await act(async () => {
      await result.current.expandAll(2, stopped.signal);
    });

    expect(result.current.error).toBeNull();

    await act(async () => {
      await result.current.expandAll(2, new AbortController().signal);
    });
    rerender({ loaded: tree(OTHER, level("", [node(B, false)])), open: [] });

    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });
  });

  it("drops the open ids a loaded level no longer holds, once, with no request", async () => {
    expect.hasAssertions();

    const onOpenChange = vi.fn<(open: string[]) => void>();
    const loaded = tree(
      GROUPED,
      level("", [node(A, true)]),
      level(A, [node(A_X, false, EVENTS)]),
    );
    const open = ["/0:a/1:gone", "/0:gone", A];
    const { rerender } = draw(loaded, open, onOpenChange);

    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith([A]);
    });
    rerender({ loaded, open });

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(readGroupBatch).not.toHaveBeenCalled();
  });

  it("keeps open ids under a level that holds more pages than it shows", () => {
    const onOpenChange = vi.fn<(open: string[]) => void>();
    const loaded = tree(GROUPED, level("", [node(A, true)], TWO_PAGES));

    draw(loaded, ["/0:later"], onOpenChange);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("reads the next page of a level once, however often asked, and appends it", async () => {
    expect.hasAssertions();

    serveLevel(level("", [node(B, false)], SECOND_PAGE));
    const loaded = tree(GROUPED, level("", [node(A, false)], TWO_PAGES));
    const { result } = draw(loaded);

    act(() => {
      result.current.loadMore("");
      result.current.loadMore("");
    });
    await waitFor(() => {
      expect(result.current.groups?.map((group) => group.id)).toStrictEqual([
        A,
        B,
      ]);
    });
    act(() => {
      result.current.loadMore("");
    });

    expect(result.current.pages.get("")).toMatchObject({ page: 2, total: 2 });
    expect(listSent()).toStrictEqual(["@2"]);
  });

  it("shows only the first page again on a query returned to", async () => {
    expect.hasAssertions();

    serveLevel(level("", [node(B, false)], SECOND_PAGE));
    const loaded = tree(GROUPED, level("", [node(A, false)], TWO_PAGES));
    const { rerender, result } = draw(loaded);

    act(() => {
      result.current.loadMore("");
    });
    await waitFor(() => {
      expect(result.current.groups).toHaveLength(2);
    });
    rerender({ loaded: tree(OTHER, level("", [node(B, false)])), open: [] });
    rerender({ loaded, open: [] });

    expect(result.current.groups).toHaveLength(1);
  });

  it("reads the next page of a group's events once, and appends it", async () => {
    expect.hasAssertions();

    const first = { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO };
    const second = { ...EVENTS, events: [EVENT_TWO], page: PAGE_TWO_OF_TWO };
    answers.set(`${B}@1`, {
      events: [{ parent: B, read: first }],
      levels: [],
    });
    answers.set(`${B}@2`, {
      events: [{ parent: B, read: second }],
      levels: [],
    });
    const { result } = draw(tree(GROUPED, level("", [node(B, false)])), [B]);

    await waitFor(() => {
      expect(result.current.groups?.[0]?.events?.events).toHaveLength(1);
    });
    act(() => {
      result.current.loadMoreEvents(B);
      result.current.loadMoreEvents(B);
    });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.events?.events).toStrictEqual([
        EVENT_ONE,
        EVENT_TWO,
      ]);
    });

    expect(result.current.groups?.[0]?.events?.page.page).toBe(2);
    expect(listSent()).toStrictEqual([`${B}@1`, `${B}@2`]);
  });

  it("names a failed group alone, and sends it again only on retry", async () => {
    expect.hasAssertions();

    failing.add(`${A}@1`);
    serveLevel(level(A, [node(A_X, false)]), level(B, [node(B_X, false)]));
    const loaded = tree(GROUPED, level("", [node(A, true), node(B, true)]));
    const { rerender, result } = draw(loaded, [A]);

    await waitFor(() => {
      expect(result.current.error?.message).toBe(`no ${A}@1`);
    });

    expect(result.current.failed).toStrictEqual(new Set([A]));

    // Opening and closing another group, and a new tree, leave it be.
    rerender({ loaded, open: [A, B] });
    await waitFor(() => {
      expect(result.current.groups?.[1]?.children).toHaveLength(1);
    });
    rerender({ loaded, open: [A] });
    rerender({
      loaded: tree(GROUPED, level("", [node(A, true), node(B, true)])),
      open: [A],
    });

    expect(result.current.failed).toStrictEqual(new Set([A]));
    expect(listSent()).toStrictEqual([`${A}@1`, `${B}@1`]);

    act(() => {
      result.current.retry();
    });

    // Forgotten the moment it is asked again, before the answer.
    await waitFor(() => {
      expect(result.current.failed.size).toBe(0);
    });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });

    expect(result.current.error).toBeNull();
    expect(listSent()).toStrictEqual([`${A}@1`, `${B}@1`, `${A}@1`]);
  });

  it("reads a failed group again once it is closed and opened", async () => {
    expect.hasAssertions();

    failing.add(`${A}@1`);
    serveLevel(level(A, [node(A_X, false)]));
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = draw(loaded, [A]);

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });
    rerender({ loaded, open: [] });

    // The notice stays until Retry.
    expect(result.current.error).not.toBeNull();

    rerender({ loaded, open: [A] });
    await waitFor(() => {
      expect(result.current.groups?.[0]?.children).toHaveLength(1);
    });

    expect(result.current.error).toBeNull();
  });

  it("forgets the failure of a group since closed on retry, with no read", async () => {
    expect.hasAssertions();

    failing.add(`${A}@1`);
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = draw(loaded, [A]);

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });
    rerender({ loaded, open: [] });
    act(() => {
      result.current.retry();
    });
    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });

    expect(listSent()).toStrictEqual([`${A}@1`]);
  });

  it("reads a failed next page again on retry, and when asked again", async () => {
    expect.hasAssertions();

    serveLevel(level("", [node(B, false)], SECOND_PAGE));
    failing.add("@2");
    const { result } = draw(
      tree(GROUPED, level("", [node(A, false)], TWO_PAGES)),
    );

    act(() => {
      result.current.loadMore("");
    });
    await waitFor(() => {
      expect(result.current.failed).toStrictEqual(new Set([""]));
    });
    failing.add("@2");
    act(() => {
      result.current.retry();
    });
    await waitFor(() => {
      expect(listSent()).toHaveLength(2);
    });
    await waitFor(() => {
      expect(result.current.failed).toStrictEqual(new Set([""]));
    });
    act(() => {
      result.current.loadMore("");
    });
    await waitFor(() => {
      expect(result.current.groups).toHaveLength(2);
    });

    expect(result.current.error).toBeNull();
  });

  it("starts with nothing failed on a query returned to", async () => {
    expect.hasAssertions();

    failing.add(`${A}@1`);
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const { rerender, result } = draw(loaded, [A]);

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });
    rerender({ loaded: tree(OTHER, level("", [node(B, false)])), open: [] });

    expect(result.current.error).toBeNull();

    rerender({ loaded, open: [] });

    expect(result.current.error).toBeNull();
    expect(result.current.failed.size).toBe(0);
  });

  it("draws nothing of an answer or a failure that arrives after a later tree", async () => {
    expect.hasAssertions();

    const late = defer<GroupBatchRead>();
    readGroupBatch.mockReturnValue(late.promise);
    const { rerender, result } = draw(
      tree(GROUPED, level("", [node(A, true)])),
      [A],
    );

    rerender({
      loaded: tree(OTHER, level("", [node(B, false)]), level(A, [])),
      open: [A],
    });
    await act(async () => {
      late.reject(new Error("late"));
      await late.promise.catch(() => {});
    });

    expect(result.current.error).toBeNull();
    expect(result.current.groups?.map((group) => group.id)).toStrictEqual([B]);
    expect(result.current.pages.get(A)?.total).toBe(0);
  });

  describe("toLoadedGroups", () => {
    it("leaves children null until loaded, and empty for a group without", () => {
      const store = mergePages(emptyStore("k"), [
        levelRead("", [
          groupNode("/0:a", true),
          groupNode("/0:b", false),
          groupNode("/0:c", true),
        ]),
        levelRead("/0:c", [groupNode("/0:c/1:x", false)]),
      ]);
      const { groups } = drawStore(store);

      expect(groups?.map((group) => group.children?.length)).toStrictEqual([
        undefined,
        0,
        1,
      ]);
      // A level never read has no groups, at the top or beneath one.
      expect(groups?.[0]?.children).toBeNull();
      expect(drawStore(emptyStore("k")).groups).toBeNull();
    });

    it("holds the events read for one place apart from those read for everywhere", () => {
      const read = {
        events: [],
        page: { count: 1, page: 1, size: 100, total: 0 },
      };
      const store = mergeEvents(
        mergePages(emptyStore("k"), [
          levelRead("", [groupNode("/0:a", false), groupNode("/0:b", false)]),
        ]),
        { parent: "2026-03/0:a", read },
      );
      const [first, second] = drawStore(store).groups ?? [];

      expect(first?.events).toBeNull();
      expect(first?.placeEvents).toStrictEqual(new Map([["2026-03", read]]));
      expect(second).not.toHaveProperty("placeEvents");
    });

    it("carries the counts and values a group arrived with", () => {
      const store = mergePages(emptyStore("k"), [
        levelRead("", [
          {
            ...groupNode("/0:a", false),
            columnCounts: [2],
            periodCounts: [{ count: 1, period: "2026-03-01" }],
            spanCounts: [3, 0],
            values: [{ metric: "count", previous: null, value: 1 }],
          },
        ]),
      ]);

      expect(drawStore(store).groups?.[0]).toMatchObject({
        columnCounts: [2],
        periodCounts: [{ count: 1, period: "2026-03-01" }],
        spanCounts: [3, 0],
        values: [{ metric: "count", previous: null, value: 1 }],
      });
    });
  });

  describe("toPages", () => {
    it("gives each level's page by its parent", () => {
      const store = mergePages(emptyStore("k"), [
        levelRead("", [groupNode("/0:a", false)]),
      ]);

      expect(drawStore(store).pages.get("")).toStrictEqual({
        count: 1,
        page: 1,
        size: 100,
        total: 1,
      });
    });
  });
});
