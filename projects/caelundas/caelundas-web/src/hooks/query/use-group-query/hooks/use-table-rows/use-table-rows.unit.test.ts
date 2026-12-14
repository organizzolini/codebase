import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.constants";

import { useTableRows } from "./use-table-rows";

import type {
  LoadedGroup,
  PageData,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { LayoutGroupsAction } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseGroupLevelsResult } from "../../../../query-data/use-group-levels/use-group-levels.types";
import type {
  UseTableRowsData,
  UseTableRowsOptions,
} from "./use-table-rows.types";

/**
 * What the levels hold: nothing yet, or the groups and pages given.
 */
function levels(
  groups: LoadedGroup[] | null = null,
  pages: [string, PageData][] = [],
): UseGroupLevelsResult {
  return {
    error: null,
    expandAll: vi.fn(),
    groups,
    isLoading: groups === null,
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

const EVENTS = Array.from({ length: 250 }, (_value, index) => record(index));
const OPTIONS: UseTableRowsOptions = {
  events: EVENTS,
  grouping: [],
};
const FIRST_OF_TWO: PageData = { count: 2, limit: 1, page: 1, total: 2 };

/**
 * The data a table is given: the levels, and the groups open with where to change them.
 */
function dataOf(
  loadedLevels: UseGroupLevelsResult,
  open: readonly string[] = [],
  dispatch = vi.fn<(action: LayoutGroupsAction) => void>(),
): UseTableRowsData {
  return {
    levels: loadedLevels,
    open: {
      dispatch,
      state: {
        ...INITIAL_LAYOUT_GROUPS,
        expanded: new Set(open),
      },
    },
  };
}

describe(useTableRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useTableRows(OPTIONS, dataOf(levels())),
    );

    expect(result.current).toStrictEqual({
      levelIcons: expect.any(Array) as unknown[],
      more: expect.any(Function) as () => void,
      rows: expect.any(Array) as unknown[],
      toggle: expect.any(Function) as () => void,
    });
  });

  it("shows every event of the page the API cut, numbered from where it starts", () => {
    const { result } = renderHook(() =>
      useTableRows({ ...OPTIONS, firstPosition: 301 }, dataOf(levels())),
    );
    const events = result.current.rows.filter((row) => row.kind === "event");

    expect(events).toHaveLength(250);
    expect(events[0]).toMatchObject({ position: 301 });
  });

  it("opens or closes a group by its id, through the state", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
    const { result } = renderHook(() =>
      useTableRows(OPTIONS, dataOf(levels(), [], dispatch)),
    );

    act(() => {
      result.current.toggle("a");
    });

    expect(dispatch).toHaveBeenCalledWith({ id: "a", type: "toggle" });
  });

  describe("a grouped table", () => {
    const grouped: UseTableRowsOptions = {
      ...OPTIONS,
      grouping: [{ field: "year" }, { field: "month" }],
    };

    /**
     * The ids and kinds of the rows, in order.
     */
    function listRows(
      loadedLevels: UseGroupLevelsResult,
      open: readonly string[] = [],
    ): string[] {
      const { result } = renderHook(() =>
        useTableRows(grouped, dataOf(loadedLevels, open)),
      );

      return result.current.rows.map((row) => `${row.kind}:${row.id}`);
    }

    it("lists the groups loaded as closed rows, with no events, and empty ones too", () => {
      expect(
        listRows(
          levels([
            loaded("a", { children: null, hasChildren: true }),
            loaded("empty", { count: 0 }),
          ]),
        ),
      ).toStrictEqual(["group:a", "group:empty"]);
    });

    it("takes a group's counts for each column from the API", () => {
      const { result } = renderHook(() =>
        useTableRows(grouped, dataOf(levels([loaded("a")]))),
      );

      expect(result.current.rows[0]).toMatchObject({ columnCounts: [0, 3] });
    });

    it("lists the groups beneath an open group, depth first, and the events of an open leaf", () => {
      const events = {
        events: [record(0), record(1)],
        groupOrder: [],
        page: { count: 1, limit: 100, page: 1, total: 2 },
      };

      expect(
        listRows(
          levels([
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

    it("adds a row to show more groups under a level with pages left, and more events under a leaf", () => {
      const events = {
        events: [record(0)],
        groupOrder: [],
        page: FIRST_OF_TWO,
      };

      expect(
        listRows(
          levels(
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

    it("loads the next page of a level of groups, or of a group's events, by the list's id", () => {
      const loadMore = vi.fn();
      const loadMoreEvents = vi.fn();
      const { result } = renderHook(() =>
        useTableRows(
          grouped,
          dataOf({
            ...levels([loaded("a")], [["a", FIRST_OF_TWO]]),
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
          dataOf({ ...levels([loaded("a")]), error: new Error("no api") }),
        ),
      );

      expect(result.current.rows).toHaveLength(1);
    });

    it("throws a failed first read, as a failed load does", () => {
      expect(() =>
        renderHook(() =>
          useTableRows(
            grouped,
            dataOf({ ...levels(), error: new Error("no api") }),
          ),
        ),
      ).toThrow("no api");
    });
  });
});
