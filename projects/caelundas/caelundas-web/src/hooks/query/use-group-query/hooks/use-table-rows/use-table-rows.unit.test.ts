import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  TableGroupsContext,
  UNPROVIDED_TABLE_GROUPS,
} from "../../../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.constants";
import { useBuildEventGroups } from "../../../../group-strip/use-event-group-tree/hooks/use-build-event-groups/use-build-event-groups";

import { useTableRows } from "./use-table-rows";

import type { TableGroupsAction } from "../../../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.types";
import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableRowsOptions } from "./use-table-rows.types";
import type { ReactNode } from "react";

// Events can only build groups that hold some, so a group with none is handed the table by the tree builder.
vi.mock(
  import("../../../../group-strip/use-event-group-tree/hooks/use-build-event-groups/use-build-event-groups"),
  async (importOriginal) => {
    const original = await importOriginal();
    const build = vi.fn(original.useBuildEventGroups().buildEventGroups);

    return {
      ...original,
      useBuildEventGroups: () => ({ buildEventGroups: build }),
    };
  },
);

const { buildEventGroups } = renderHook(() => useBuildEventGroups()).result
  .current;

/**
 * A group of the tree, with the events it holds and its subgroups.
 */
function node(
  id: string,
  events: CalendarEventRecord[],
  children: EventGroupNode[] = [],
): EventGroupNode {
  return {
    children,
    count: events.length,
    events,
    id,
    key: id,
    label: id,
    level: 0,
    path: [id],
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
  anchor: new Date("2026-03-01T12:00:00.000Z"),
  events: EVENTS,
  fields: [],
  grouping: [],
  sort: undefined,
  timeZone: "UTC",
};

describe(useTableRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableRows(OPTIONS));

    expect(result.current).toStrictEqual({
      levelIcons: expect.any(Array) as unknown[],
      more: expect.any(Function) as () => void,
      rows: expect.any(Array) as unknown[],
      toggle: expect.any(Function) as () => void,
    });
  });

  it("shows every event of the page the API cut, numbered from where it starts", () => {
    const { result } = renderHook(() =>
      useTableRows({ ...OPTIONS, firstPosition: 301 }),
    );
    const events = result.current.rows.filter((row) => row.kind === "event");

    expect(events).toHaveLength(250);
    expect(events[0]).toMatchObject({ position: 301 });
  });

  it("leaves the state to a provider, and tells it the groups", () => {
    const dispatch = vi.fn<(action: TableGroupsAction) => void>();
    const { result } = renderHook(() => useTableRows(OPTIONS), {
      wrapper: ({ children }: { children: ReactNode }) =>
        createElement(
          TableGroupsContext,
          {
            value: { ...UNPROVIDED_TABLE_GROUPS, dispatch, provided: true },
          },
          children,
        ),
    });

    act(() => {
      result.current.toggle("a");
    });

    expect(dispatch).toHaveBeenCalledWith({ id: "a", type: "toggle" });
    // The first groups are registered, so groups opened on the same ids elsewhere stay open.
    expect(dispatch).toHaveBeenCalledWith({
      firstPath: [],
      groupIds: [],
      groupLevels: [],
      type: "register",
    });
  });

  it("starts over the groups for new data, and registers the same data again", () => {
    const dispatch = vi.fn<(action: TableGroupsAction) => void>();
    const { rerender } = renderHook(
      (options: UseTableRowsOptions) => useTableRows(options),
      {
        initialProps: OPTIONS,
        wrapper: ({ children }: { children: ReactNode }) =>
          createElement(
            TableGroupsContext,
            {
              value: { ...UNPROVIDED_TABLE_GROUPS, dispatch, provided: true },
            },
            children,
          ),
      },
    );

    rerender({ ...OPTIONS, lastDay: "2026-03-29" });

    const types = dispatch.mock.calls
      .map(([action]) => action.type)
      .filter((type) => type === "register" || type === "reset");

    expect(types).toStrictEqual(["register", "reset"]);
  });

  describe("hiding empty groups", () => {
    const grouped: UseTableRowsOptions = {
      ...OPTIONS,
      grouping: [{ field: "year" }],
    };

    /**
     * The ids of the group rows, in order.
     */
    function listGroupRows(options: UseTableRowsOptions): string[] {
      vi.mocked(buildEventGroups).mockReturnValueOnce([
        node("full", [record(0), record(1)]),
        node("empty", []),
        node("hollow", [], [node("hollow-a", []), node("hollow-b", [])]),
      ]);

      const { result } = renderHook(() => useTableRows(options));

      return result.current.rows.flatMap((row) =>
        row.kind === "group" ? [row.id] : [],
      );
    }

    it("shows every group, empty ones too, always", () => {
      expect(listGroupRows(grouped)).toStrictEqual(["full", "empty", "hollow"]);
    });
  });
});
