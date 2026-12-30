import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";

import { useTableRows } from "./use-table-rows";

import type {
  CalendarEventRecord,
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";
import type { UseGroupFacetsResult } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.types";
import type { LayoutGroupsAction } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { TableRowModel } from "../../layout-database-table.types";
import type {
  UseTableRowsData,
  UseTableRowsOptions,
} from "./use-table-rows.types";

/**
 * What the facets hold: nothing yet, or the groups and pages given.
 */
function facets(
  groups: LoadedGroup[] | null = null,
  pages: [string, PageData][] = [],
): UseGroupFacetsResult {
  return {
    error: null,
    expandAll: vi.fn(),
    failed: new Set<string>(),
    groups,
    loadMore: vi.fn(),
    loadMoreEvents: vi.fn(),
    pages: new Map(pages),
    retry: vi.fn(),
  };
}

/**
 * A group loaded: its level, children, events and the counts the API gave.
 */
function loaded(
  id: string,
  options: Readonly<Partial<LoadedGroup>> = {},
): LoadedGroup {
  return {
    children: [],
    columnCounts: [0, 3],
    count: 3,
    events: null,
    hasChildren: false,
    id,
    key: id,
    label: id,
    level: 0,
    ...options,
  };
}

function record(index: number): CalendarEventRecord {
  const at = new Date(Date.UTC(2026, 2, 4, 0, index));

  return {
    attributes: [],
    color: null,
    durationMinutes: 0,
    end: at,
    id: `event-${String(index)}`,
    name: `Event ${String(index)}`,
    note: "",
    start: at,
    timezone: "UTC",
  };
}

const EVENTS = Array.from({ length: 250 }, (_value, index) => record(index));
const OPTIONS: UseTableRowsOptions = {
  events: EVENTS,
  grouping: { facets: [] },
};
const FIRST_OF_TWO: PageData = { count: 2, page: 1, size: 1, total: 2 };

/**
 * The data a table is given: the facets, and the groups open with where to change them.
 */
function dataOf(
  loadedFacets: UseGroupFacetsResult,
  open: readonly string[] = [],
  dispatch = vi.fn<(action: LayoutGroupsAction) => void>(),
): UseTableRowsData {
  return {
    facets: loadedFacets,
    open: {
      dispatch,
      state: {
        ...INITIAL_LAYOUT_GROUPS,
        expanded: new Set(open),
      },
    },
  };
}

const ONE_PAGE_OF_TWO: PageData = { count: 2, page: 1, size: 1, total: 2 };

/** A loaded group of the row cases. */
function drawnGroup(
  id: string,
  options: Readonly<Partial<LoadedGroup>> = {},
): LoadedGroup {
  return {
    children: null,
    columnCounts: [0, 2],
    count: 2,
    events: null,
    hasChildren: false,
    id,
    key: id,
    label: id,
    level: 0,
    ...options,
  };
}

/** An event of the row cases. */
function drawnRecord(id: string): CalendarEventRecord {
  const at = new Date("2026-03-04T10:00:00.000Z");

  return {
    attributes: [],
    color: null,
    durationMinutes: 0,
    end: at,
    id,
    name: id,
    note: "",
    start: at,
    timezone: "UTC",
  };
}

const DRAWN_TREE = [
  drawnGroup("a", {
    children: [
      drawnGroup("a-x", { level: 1 }),
      drawnGroup("a-y", { level: 1 }),
    ],
    hasChildren: true,
  }),
  drawnGroup("b"),
];

/** The rows of a grouped table, with these groups open and failed. */
function toFacetRows(
  groups: LoadedGroup[],
  view: Readonly<{
    expanded: ReadonlySet<string>;
    failed: ReadonlySet<string>;
    pages: ReadonlyMap<string, PageData>;
  }>,
): TableRowModel[] {
  const grouped = { events: [], grouping: { facets: ["year"] as const } };
  const data = dataOf({ ...facets(groups, [...view.pages]) }, [
    ...view.expanded,
  ]);
  const { result } = renderHook(() =>
    useTableRows(grouped, {
      ...data,
      facets: { ...data.facets, failed: view.failed },
    }),
  );

  return result.current.rows;
}

/** The rows of a table that is not grouped. */
function toFlatRows(
  events: readonly CalendarEventRecord[],
  firstPosition?: number,
): TableRowModel[] {
  const options = { events, firstPosition, grouping: { facets: [] } };
  const { result } = renderHook(() => useTableRows(options, dataOf(facets())));

  return result.current.rows;
}

describe(useTableRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useTableRows(OPTIONS, dataOf(facets())),
    );

    expect(result.current).toStrictEqual({
      facetIcons: expect.any(Array) as unknown[],
      more: expect.any(Function) as () => void,
      rows: expect.any(Array) as unknown[],
      toggle: expect.any(Function) as () => void,
    });
  });

  it("shows every event of the page the API cut, numbered from where it starts", () => {
    const { result } = renderHook(() =>
      useTableRows({ ...OPTIONS, firstPosition: 301 }, dataOf(facets())),
    );
    const events = result.current.rows.filter((row) => row.kind === "event");

    expect(events).toHaveLength(250);
    expect(events[0]).toMatchObject({ position: 301 });
  });

  it("opens or closes a group by its id, through the state", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
    const { result } = renderHook(() =>
      useTableRows(OPTIONS, dataOf(facets(), [], dispatch)),
    );

    act(() => {
      result.current.toggle("a");
    });

    expect(dispatch).toHaveBeenCalledWith({ id: "a", type: "toggle" });
  });

  describe("a grouped table", () => {
    const grouped: UseTableRowsOptions = {
      ...OPTIONS,
      grouping: { facets: ["year", "month"] },
    };

    /**
     * The ids and kinds of the rows, in order.
     */
    function listRows(
      loadedFacets: UseGroupFacetsResult,
      open: readonly string[] = [],
    ): string[] {
      const { result } = renderHook(() =>
        useTableRows(grouped, dataOf(loadedFacets, open)),
      );

      return result.current.rows.map((row) => `${row.kind}:${row.id}`);
    }

    it("lists the groups loaded as closed rows, with no events, and empty ones too", () => {
      expect(
        listRows(
          facets([
            loaded("a", { children: null, hasChildren: true }),
            loaded("empty", { count: 0 }),
          ]),
        ),
      ).toStrictEqual(["group:a", "group:empty"]);
    });

    it("takes a group's counts for each column from the API", () => {
      const { result } = renderHook(() =>
        useTableRows(grouped, dataOf(facets([loaded("a")]))),
      );

      expect(result.current.rows[0]).toMatchObject({ columnCounts: [0, 3] });
    });

    it("lists the groups beneath an open group, depth first, and the events of an open leaf", () => {
      const events = {
        events: [record(0), record(1)],
        page: { count: 1, page: 1, size: 100, total: 2 },
      };

      expect(
        listRows(
          facets([
            loaded("a", {
              children: [loaded("a-x", { events, level: 1 })],
              hasChildren: true,
            }),
            loaded("b", { children: null, hasChildren: true }),
          ]),
          ["a", "a-x"],
        ),
      ).toStrictEqual([
        "group:a",
        "group:a-x",
        "event:a-x|event-0",
        "event:a-x|event-1",
        "group:b",
      ]);
    });

    it("adds a row to show more groups under a facet with pages left, and more events under a leaf", () => {
      const events = {
        events: [record(0)],
        page: FIRST_OF_TWO,
      };

      expect(
        listRows(
          facets(
            [
              loaded("a", {
                children: [loaded("a-x", { events, level: 1 })],
                hasChildren: true,
              }),
            ],
            [["a", FIRST_OF_TWO]],
          ),
          ["a", "a-x"],
        ),
      ).toStrictEqual([
        "group:a",
        "group:a-x",
        "event:a-x|event-0",
        "more:a-x|more",
        "more:a|more",
      ]);
    });

    it("loads the next page of a facet of groups, or of a group's events, by the list's id", () => {
      const loadMore = vi.fn();
      const loadMoreEvents = vi.fn();
      const { result } = renderHook(() =>
        useTableRows(
          grouped,
          dataOf({
            ...facets([loaded("a")], [["a", FIRST_OF_TWO]]),
            loadMore,
            loadMoreEvents,
          }),
        ),
      );

      act(() => {
        result.current.more("a", 1);
        result.current.more("leaf", 1);
      });

      expect(loadMore).toHaveBeenCalledExactlyOnceWith("a");
      expect(loadMoreEvents).toHaveBeenCalledExactlyOnceWith("leaf");
    });

    it("keeps the rows it has when a later read fails", () => {
      const { result } = renderHook(() =>
        useTableRows(
          grouped,
          dataOf({ ...facets([loaded("a")]), error: new Error("no api") }),
        ),
      );

      expect(result.current.rows).toHaveLength(1);
    });
  });

  describe("toFlatRows", () => {
    it("lists the events at the top, in order, numbered from 1", () => {
      const rows = toFlatRows([drawnRecord("e1"), drawnRecord("e2")]);

      expect(rows.map((row) => [row.kind, row.depth, row.id])).toStrictEqual([
        ["event", 0, "e1"],
        ["event", 0, "e2"],
      ]);
      expect(
        rows.map((row) => row.kind === "event" && row.position),
      ).toStrictEqual([1, 2]);
    });

    it("numbers the events from where the page starts", () => {
      const rows = toFlatRows([drawnRecord("e1"), drawnRecord("e2")], 101);

      expect(
        rows.map((row) => row.kind === "event" && row.position),
      ).toStrictEqual([101, 102]);
    });
  });

  describe("toFacetRows", () => {
    const view = {
      failed: new Set<string>(),
      pages: new Map<string, PageData>(),
    };

    it("lists closed groups alone, with the counts the API gave", () => {
      const rows = toFacetRows(DRAWN_TREE, {
        ...view,
        expanded: new Set(),
      });

      expect(rows.map((row) => `${row.kind}:${row.id}`)).toStrictEqual([
        "group:a",
        "group:b",
      ]);
      expect(rows[0]).toMatchObject({ columnCounts: [0, 2], expanded: false });
    });

    it("holds the loaded children beneath each group's node, for the colors", () => {
      const rows = toFacetRows(DRAWN_TREE, { ...view, expanded: new Set() });
      const node = rows[0]?.kind === "group" ? rows[0].node : undefined;

      expect(node?.children.map((child) => child.id)).toStrictEqual([
        "a-x",
        "a-y",
      ]);
    });

    it("lists the children of an open group one facet deeper, and nothing of one not loaded", () => {
      const groups = [...DRAWN_TREE, drawnGroup("c", { hasChildren: true })];
      const rows = toFacetRows(groups, {
        ...view,
        expanded: new Set(["a", "c"]),
      });

      expect(rows.map((row) => [row.id, row.depth])).toStrictEqual([
        ["a", 0],
        ["a-x", 1],
        ["a-y", 1],
        ["b", 0],
        ["c", 0],
        ["c|placeholder", 1],
      ]);
    });

    it("lists an open leaf's events, and a row to show more when it has pages left", () => {
      const leaf = drawnGroup("leaf", {
        events: {
          events: [drawnRecord("e1")],
          page: ONE_PAGE_OF_TWO,
        },
      });
      const rows = toFacetRows([leaf], {
        ...view,
        expanded: new Set(["leaf"]),
      });

      expect(rows.map((row) => row.id)).toStrictEqual([
        "leaf",
        "leaf|e1",
        "leaf|more",
      ]);
      expect(rows[2]).toMatchObject({
        kind: "more",
        next: 1,
        remaining: 1,
        shown: 1,
        total: 2,
      });
    });

    it("draws one group placeholder row beneath an expanded group whose subgroups are not read", () => {
      const rows = toFacetRows([drawnGroup("a", { hasChildren: true })], {
        ...view,
        expanded: new Set(["a"]),
      });

      expect(rows.map((row) => row.kind)).toStrictEqual([
        "group",
        "placeholder",
      ]);
      expect(rows[1]).toStrictEqual({
        contents: "groups",
        depth: 1,
        id: "a|placeholder",
        kind: "placeholder",
      });
    });

    it("draws the subgroups and no placeholder once they are read", () => {
      const rows = toFacetRows(
        [
          drawnGroup("a", {
            children: [drawnGroup("a-x", { level: 1 })],
            hasChildren: true,
          }),
        ],
        { ...view, expanded: new Set(["a"]) },
      );

      expect(rows.map((row) => row.kind)).toStrictEqual(["group", "group"]);
    });

    it("draws one event placeholder row for an event group's pending events, however many", () => {
      const rows = toFacetRows([drawnGroup("leaf", { count: 40 })], {
        ...view,
        expanded: new Set(["leaf"]),
      });

      expect(rows.slice(1)).toStrictEqual([
        {
          contents: "events",
          depth: 1,
          id: "leaf|placeholder",
          kind: "placeholder",
        },
      ]);
    });

    it("draws no placeholder for a group that is closed", () => {
      const rows = toFacetRows(
        [drawnGroup("a", { count: 40, hasChildren: true })],
        {
          ...view,
          expanded: new Set(),
        },
      );

      expect(rows.map((row) => row.kind)).toStrictEqual(["group"]);
    });

    it("draws no placeholder for a group whose id failed", () => {
      const rows = toFacetRows([drawnGroup("a", { hasChildren: true })], {
        ...view,
        expanded: new Set(["a"]),
        failed: new Set(["a"]),
      });

      expect(rows.map((row) => row.kind)).toStrictEqual(["group"]);
    });

    it("adds a row to show more groups under an open group with pages left", () => {
      const rows = toFacetRows(DRAWN_TREE, {
        ...view,
        expanded: new Set(["a"]),
        pages: new Map([["a", ONE_PAGE_OF_TWO]]),
      });

      expect(rows.map((row) => row.id)).toContain("a|more");
    });
  });
});
