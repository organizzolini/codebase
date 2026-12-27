import { act, renderHook } from "@testing-library/react";
import { createElement, use } from "react";
import { describe, expect, it, vi } from "vitest";

import { MetricCatalogFixture } from "../../../../../../../testing/metrics/metric-catalog";
import { useLayoutOpen } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LayoutGroupsProvider } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider";

import { useLayoutMetricGroups } from "./use-layout-metric-groups";

import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
import type { LoadedGroup } from "../../../../../calendar-frame/events-api.types";
import type { UseGroupLevelsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { UseLayoutMetricGroupsResult } from "./use-layout-metric-groups.types";
import type { ReactNode } from "react";

function group(
  id: string,
  events: number,
  children: LoadedGroup[] | null = null,
): LoadedGroup {
  return {
    children,
    count: events,
    events: null,
    hasChildren: children === null || children.length > 0,
    id,
    key: id.split(":").at(-1) ?? null,
    label: id.split(":").at(-1) ?? id,
    level: id.split("/").length - 2,
    values: [{ metric: "events", previous: null, value: events }],
  };
}

const LOADED: LoadedGroup[] = [
  group("/0:Alpha", 6, [
    group("/0:Alpha/1:One", 4),
    group("/0:Alpha/1:Two", 2),
  ]),
  group("/0:Beta", 4),
];

const EMPTY = readLevels(null);
const PAIR: LoadedGroup[] = [group("/0:Alpha", 6), group("/0:Beta", 4)];
const WITH_ZERO: LoadedGroup[] = [...LOADED, group("/0:Zero", 0)];

function readIds(result: { current: UseLayoutMetricGroupsResult }): string[] {
  return result.current.rows.map((row) => row.group.id);
}

/** The levels a layout read, stable as they are between reads. */
function readLevels(
  loaded: null | readonly LoadedGroup[],
): UseGroupLevelsResult {
  return {
    error: null,
    expandAll: vi.fn<UseGroupLevelsResult["expandAll"]>(),
    failed: new Set<string>(),
    groups: loaded === null ? null : [...loaded],
    loadMore: vi.fn<UseGroupLevelsResult["loadMore"]>(),
    loadMoreEvents: vi.fn<UseGroupLevelsResult["loadMoreEvents"]>(),
    pages: new Map(),
    retry: vi.fn<UseGroupLevelsResult["retry"]>(),
  };
}

const LEVELS = new Map<null | readonly LoadedGroup[], UseGroupLevelsResult>();

/** A loaded group of the tree's cases. */
function treeGroup(id: string, change: Partial<LoadedGroup> = {}): LoadedGroup {
  return {
    children: null,
    count: 1,
    events: null,
    hasChildren: false,
    id,
    key: "key",
    label: id,
    level: 0,
    ...change,
  };
}

/** The groups of a layout, over the open state the page shares. */
function useLayout(
  loaded: null | readonly LoadedGroup[],
  sort?: readonly SortLevelInput[],
): UseLayoutMetricGroupsResult {
  const open = useLayoutOpen();
  let levels = LEVELS.get(loaded);

  if (levels === undefined) {
    levels = readLevels(loaded);
    LEVELS.set(loaded, levels);
  }

  return useLayoutMetricGroups(levels, { open, sort });
}

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return createElement(
    MetricCatalogFixture,
    null,
    createElement(LayoutGroupsProvider, null, children),
  );
}

const VIEW = { expanded: new Set<string>(), failed: new Set<string>() };

/** The tree the hook draws of loaded groups, with these open and failed. */
function readTree(
  loaded: readonly LoadedGroup[],
  view: Readonly<{ expanded: Set<string>; failed: Set<string> }>,
): UseLayoutMetricGroupsResult["groups"] {
  const levels = { ...readLevels(loaded), failed: view.failed };
  const open = {
    dispatch: vi.fn(),
    state: { ...INITIAL_LAYOUT_GROUPS, expanded: view.expanded },
  };
  const { result } = renderHook(() =>
    useLayoutMetricGroups(levels, { open, sort: undefined }),
  );

  return result.current.groups;
}

describe(useLayoutMetricGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () =>
        useLayoutMetricGroups(EMPTY, {
          open: useLayoutOpen(),
          sort: undefined,
        }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      expanded: new Set<string>(),
      groups: [],
      rows: [],
      toggle: expect.any(Function) as () => void,
    });
  });

  it("shows only the top-level groups until one is opened, with no first path open", () => {
    const { result } = renderHook(() => useLayout(LOADED), { wrapper });

    expect([...result.current.expanded]).toStrictEqual([]);
    expect(readIds(result)).toStrictEqual(["/0:Alpha", "/0:Beta"]);
  });

  it("opens and closes a group by its id, its loaded subgroups taking its place", () => {
    const { result } = renderHook(() => useLayout(LOADED), { wrapper });

    act(() => {
      result.current.toggle("/0:Alpha");
    });

    expect(readIds(result)).toStrictEqual([
      "/0:Alpha/1:One",
      "/0:Alpha/1:Two",
      "/0:Beta",
    ]);

    act(() => {
      result.current.toggle("/0:Alpha");
    });

    expect(readIds(result)).toStrictEqual(["/0:Alpha", "/0:Beta"]);
  });

  it("keeps the API's order under a sort that is not a metric", () => {
    const { result } = renderHook(
      () => useLayout(PAIR, [{ field: "name", order: "DESCENDING" }]),
      { wrapper },
    );

    expect(readIds(result)).toStrictEqual(["/0:Alpha", "/0:Beta"]);
  });

  it("keeps the API's order when the first sort is not a metric", () => {
    const { result } = renderHook(
      () =>
        useLayout(PAIR, [
          { field: "name", order: "ASCENDING" },
          { field: "events", order: "ASCENDING" },
        ]),
      { wrapper },
    );

    expect(readIds(result)).toStrictEqual(["/0:Alpha", "/0:Beta"]);
  });

  it("breaks the ties of a leading metric sort by the API's order", () => {
    const { result } = renderHook(
      () =>
        useLayout(
          [group("/0:Zed", 4), group("/0:Beta", 4), group("/0:Alpha", 6)],
          [
            { field: "events", order: "ASCENDING" },
            { field: "name", order: "ASCENDING" },
          ],
        ),
      { wrapper },
    );

    expect(readIds(result)).toStrictEqual(["/0:Zed", "/0:Beta", "/0:Alpha"]);
  });

  it("orders by a metric sort, a group with no values last", () => {
    const { values: _values, ...gone } = group("/0:Gone", 0);
    const empty: LoadedGroup = gone;
    const { result } = renderHook(
      () =>
        useLayout([empty, ...PAIR], [{ field: "events", order: "ASCENDING" }]),
      { wrapper },
    );

    expect(readIds(result)).toStrictEqual(["/0:Beta", "/0:Alpha", "/0:Gone"]);
  });

  it("keeps an open group as itself until its level has loaded", () => {
    const { result } = renderHook(() => useLayout(PAIR), { wrapper });

    act(() => {
      result.current.toggle("/0:Alpha");
    });

    expect(readIds(result)).toStrictEqual(["/0:Alpha", "/0:Beta"]);
    expect(result.current.rows[0]?.isExpandable).toBe(true);
    expect(result.current.rows[1]?.isExpandable).toBe(true);
  });

  it("names the group a toggle opens for the Group strip, and forgets it once closed", () => {
    const { result } = renderHook(
      () => ({ groups: use(LayoutGroupsContext), layout: useLayout(LOADED) }),
      { wrapper },
    );

    act(() => {
      result.current.layout.toggle("/0:Beta", "blue");
    });

    expect(result.current.groups.state.picked).toStrictEqual([
      { color: "blue", id: "/0:Beta", label: "Beta" },
    ]);

    act(() => {
      result.current.layout.toggle("/0:Beta");
    });

    expect(result.current.groups.state.picked).toStrictEqual([]);
  });

  it("names nothing for a group the tree does not hold", () => {
    const { result } = renderHook(
      () => ({ groups: use(LayoutGroupsContext), layout: useLayout(LOADED) }),
      { wrapper },
    );

    act(() => {
      result.current.layout.toggle("/0:gone");
    });

    expect(result.current.groups.state.picked).toStrictEqual([]);
  });

  it("sorts the groups at every level by a metric before it shows them", () => {
    const { result } = renderHook(
      () => useLayout(LOADED, [{ field: "events", order: "ASCENDING" }]),
      { wrapper },
    );

    expect(result.current.groups.map((item) => item.id)).toStrictEqual([
      "/0:Beta",
      "/0:Alpha",
    ]);

    act(() => {
      result.current.toggle("/0:Alpha");
    });

    expect(readIds(result)).toStrictEqual([
      "/0:Beta",
      "/0:Alpha/1:Two",
      "/0:Alpha/1:One",
    ]);
  });

  it("keeps its groups' identity across a rerender with the same inputs, sorted", () => {
    const sort: SortLevelInput[] = [{ field: "events", order: "DESCENDING" }];
    const { rerender, result } = renderHook(() => useLayout(LOADED, sort), {
      wrapper,
    });
    const { groups } = result.current;

    rerender();

    expect(result.current.groups).toBe(groups);
  });

  it("keeps its own open groups without a provider", () => {
    const { result } = renderHook(() => useLayout(LOADED));

    act(() => {
      result.current.toggle("/0:Alpha");
    });

    expect(readIds(result)).toStrictEqual([
      "/0:Alpha/1:One",
      "/0:Alpha/1:Two",
      "/0:Beta",
    ]);
  });

  it("waits on an open group's unread subgroups, then drops the wait and any failure from the answer it replaces", () => {
    const unread = (failed: readonly string[] = []): UseGroupLevelsResult => ({
      ...readLevels([group("/0:Alpha", 6)]),
      failed: new Set(failed),
    });
    const { rerender, result } = renderHook(
      ({ levels }: { levels: UseGroupLevelsResult }) =>
        useLayoutMetricGroups(levels, {
          open: useLayoutOpen(),
          sort: undefined,
        }),
      { initialProps: { levels: unread() }, wrapper },
    );

    act(() => {
      result.current.toggle("/0:Alpha");
    });

    expect(result.current.groups[0]?.pending).toStrictEqual({
      kind: "groups",
    });

    rerender({
      levels: { ...readLevels(LOADED), failed: new Set<string>() },
    });

    expect(result.current.groups[0]?.pending).toBeUndefined();
    expect(readIds(result)).toStrictEqual([
      "/0:Alpha/1:One",
      "/0:Alpha/1:Two",
      "/0:Beta",
    ]);

    rerender({ levels: unread(["/0:Alpha"]) });

    expect(result.current.groups[0]?.pending).toBeUndefined();

    rerender({ levels: unread() });

    expect(result.current.groups[0]?.pending).toStrictEqual({
      kind: "groups",
    });
  });

  it("shows no placeholders on kept groups while a new tree is read, not even a failed group's", () => {
    const { rerender, result } = renderHook(
      ({ levels }: { levels: UseGroupLevelsResult }) =>
        useLayoutMetricGroups(levels, {
          open: useLayoutOpen(),
          sort: undefined,
        }),
      {
        initialProps: {
          levels: {
            ...readLevels([group("/0:Alpha", 6)]),
            failed: new Set(["/0:Alpha"]),
          },
        },
        wrapper,
      },
    );

    act(() => {
      result.current.toggle("/0:Alpha");
    });

    expect(result.current.groups[0]?.pending).toBeUndefined();

    rerender({ levels: { ...readLevels(null), failed: new Set<string>() } });

    expect(result.current.groups[0]?.id).toBe("/0:Alpha");
    expect(result.current.groups[0]?.pending).toBeUndefined();

    rerender({ levels: { ...readLevels(null), failed: new Set<string>() } });

    expect(result.current.groups[0]?.pending).toBeUndefined();
  });

  it("shows every group, empty ones too", () => {
    const { result } = renderHook(() => useLayout(WITH_ZERO), { wrapper });

    expect(readIds(result)).toStrictEqual(["/0:Alpha", "/0:Beta", "/0:Zero"]);
  });

  describe("toMetricGroups", () => {
    it("gives the groups in order, each level beneath its parent", () => {
      const loaded = [
        treeGroup("a", {
          children: [
            treeGroup("a/x", { level: 1 }),
            treeGroup("a/y", { level: 1 }),
          ],
          hasChildren: true,
        }),
        treeGroup("b"),
      ];
      const tree = readTree(loaded, VIEW);

      expect(tree.map((node) => node.id)).toStrictEqual(["a", "b"]);
      expect(tree[0]?.children?.map((node) => node.id)).toStrictEqual([
        "a/x",
        "a/y",
      ]);
    });

    it("leaves the children out of a group whose level is not loaded, and keeps that it has some", () => {
      const [node] = readTree([treeGroup("a", { hasChildren: true })], VIEW);

      expect(node?.children).toBeUndefined();
      expect(node?.hasChildren).toBe(true);
    });

    it("gives a group with no values none to read, not a zero", () => {
      const [node] = readTree([treeGroup("a")], VIEW);

      expect(node?.values).toStrictEqual([]);
    });

    it("says an open group waits for three subgroups while its level is unread", () => {
      const [node] = readTree([treeGroup("a", { hasChildren: true })], {
        expanded: new Set(["a"]),
        failed: new Set(),
      });

      expect(node?.pending).toStrictEqual({ kind: "groups" });
      expect(node?.children).toBeUndefined();
    });

    it("says nothing waits for a closed, loaded or failed group", () => {
      const loaded = treeGroup("b", {
        children: [treeGroup("b/x", { level: 1 })],
        hasChildren: true,
      });
      const tree = readTree(
        [
          treeGroup("a", { hasChildren: true }),
          loaded,
          treeGroup("c", { hasChildren: true }),
        ],
        { expanded: new Set(["b", "c"]), failed: new Set(["c"]) },
      );

      expect(tree.map((node) => node.pending)).toStrictEqual([
        undefined,
        undefined,
        undefined,
      ]);
    });

    it("says nothing waits for an open group that has no subgroups to open into", () => {
      const [node] = readTree([treeGroup("a")], {
        expanded: new Set(["a"]),
        failed: new Set(),
      });

      expect(node?.pending).toBeUndefined();
    });

    it("keeps a group's values", () => {
      const values = [{ metric: "events", previous: 2, value: 3 }];
      const [node] = readTree([treeGroup("a", { values })], VIEW);

      expect(node?.values).toStrictEqual(values);
    });
  });

  describe("toMetricSort", () => {
    const TIED = [
      group("/0:Zed", 4),
      group("/0:Beta", 4),
      group("/0:Alpha", 6),
    ];
    const readSorted = (
      loaded: readonly LoadedGroup[],
      sort: readonly SortLevelInput[] | undefined,
    ): string[] =>
      readIds(renderHook(() => useLayout(loaded, sort), { wrapper }).result);

    it("keeps the leading metric sorts, the API's order holding from the first other", () => {
      const metric = { field: "events", order: "ASCENDING" } as const;

      expect(
        readSorted(TIED, [
          metric,
          { field: "name", order: "ASCENDING" },
          metric,
        ]),
      ).toStrictEqual(["/0:Zed", "/0:Beta", "/0:Alpha"]);
      expect(
        readSorted(PAIR, [{ field: "name", order: "ASCENDING" }, metric]),
      ).toStrictEqual(["/0:Alpha", "/0:Beta"]);
    });

    it("takes a hyphenated attribute for no metric", () => {
      // Were it a metric, the sort by events behind it would turn the two.
      expect(
        readSorted(PAIR, [
          { field: "event-subtype", order: "ASCENDING" },
          { field: "events", order: "ASCENDING" },
        ]),
      ).toStrictEqual(["/0:Alpha", "/0:Beta"]);
    });

    it("keeps none for no sort", () => {
      expect(readSorted(PAIR, undefined)).toStrictEqual([
        "/0:Alpha",
        "/0:Beta",
      ]);
    });
  });
});
