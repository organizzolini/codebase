import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTable } from "./use-table";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { TableColumn } from "../../layout-database-table.types";

vi.hoisted(() => {
  vi.resetModules();
});

const replaced = vi.hoisted(() => ({
  formatCalendarDate: undefined as
    | ((date: Date, zone: string) => string)
    | undefined,
  formatDurationSpan: undefined as
    | ((minutes: number, span: unknown) => string)
    | undefined,
}));

vi.mock(
  import("../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days"),
  async (importOriginal) => {
    const actual = await importOriginal();

    return {
      ...actual,
      useCalendarDays: () => {
        const real = actual.useCalendarDays();

        return {
          ...real,
          formatCalendarDate:
            replaced.formatCalendarDate ?? real.formatCalendarDate,
        };
      },
    };
  },
);
vi.mock(
  import("../../../../../../hooks/use-duration-span/use-duration-span"),
  async (importOriginal) => {
    const actual = await importOriginal();

    return {
      ...actual,
      useDurationSpan: () => {
        const real = actual.useDurationSpan();

        return {
          ...real,
          formatDurationSpan:
            replaced.formatDurationSpan ?? real.formatDurationSpan,
        };
      },
    };
  },
);

const ALL_MENUS = {
  isFilterable: true,
  isGroupable: true,
  isSelectable: true,
  isSortable: true,
} as const;

const {
  getCellText,
  getColumnWidth,
  getDayListing,
  getTableWidth,
  resolveColumns,
} = renderHook(() => useTable()).result.current;

function record(id: string, start: string): CalendarEventRecord {
  const at = new Date(start);

  return {
    color: null,
    durationMinutes: 0,
    end: new Date(at.getTime() + 3_600_000),
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [
      {
        depth: 0,
        id: "aspect",
        name: "Aspect",
        names: ["Aspect"],
        path: "aspect",
      },
      {
        depth: 1,
        id: "simple",
        name: "Simple",
        names: ["Aspect", "Simple"],
        path: "aspect_simple",
      },
      {
        depth: 2,
        id: "major",
        name: "Major",
        names: ["Aspect", "Simple", "Major"],
        path: "aspect_simple_major",
      },
    ],
    timezone: "UTC",
  };
}

const FIELDS: EventGroupField[] = [
  {
    description: "",
    id: "tag:aspect",
    label: "Aspect",
    levels: [],
    menus: ALL_MENUS,
    nodes: [
      {
        count: 1,
        depth: 1,
        id: "simple",
        name: "Simple",
        names: ["Simple"],
        parentId: null,
        path: "simple",
      },
    ],
    options: [],
    values: [],
  },
];
const TAG_COLUMN: TableColumn = {
  id: "tag:aspect",
  kind: "tag",
  label: "Aspect",
  prefix: "aspect",
};

describe(useTable, () => {
  describe(getCellText, () => {
    const event = record("a", "2026-03-04T10:00:00.000Z");

    it("shows an event's name", () => {
      expect(
        getCellText(event, { id: "name", kind: "name", label: "Name" }, "UTC"),
      ).toBe("Event a");
    });

    it("writes the duration in its largest units, or Instant when it lasts no time", () => {
      const duration = {
        id: "duration",
        kind: "duration",
        label: "Duration",
      } as const;

      expect(
        getCellText({ ...event, durationMinutes: 60 }, duration, "UTC"),
      ).toBe("1 h");
      expect(
        getCellText({ ...event, durationMinutes: 200 }, duration, "UTC"),
      ).toBe("3 h 20 min");
      expect(
        getCellText({ ...event, durationMinutes: 0 }, duration, "UTC"),
      ).toBe("Instant");
    });

    it("writes the start and end in the data's zone", () => {
      const start = getCellText(
        event,
        { id: "start", kind: "start", label: "Start" },
        "UTC",
      );
      const end = getCellText(
        event,
        { id: "end", kind: "end", label: "End" },
        "UTC",
      );
      const eastern = getCellText(
        event,
        { id: "start", kind: "start", label: "Start" },
        "America/New_York",
      );

      expect(start).toBe("Mar 4, 2026, 10:00 AM");
      expect(end).toBe("Mar 4, 2026, 11:00 AM");
      expect(eastern).toBe("Mar 4, 2026, 5:00 AM");
    });

    it("names the tags beneath a tag column's path, by their path past it", () => {
      expect(getCellText(event, TAG_COLUMN, "UTC")).toBe(
        "Simple, Simple / Major",
      );
      expect(
        getCellText(event, { ...TAG_COLUMN, prefix: "aspect_simple" }, "UTC"),
      ).toBe("Major");
    });

    it("shows nothing when the event has no tag there", () => {
      expect(getCellText(event, { ...TAG_COLUMN, prefix: "body" }, "UTC")).toBe(
        "",
      );
    });
  });

  describe(resolveColumns, () => {
    it("is the name and times when no ids are given", () => {
      expect(
        resolveColumns(undefined, FIELDS).map((column) => column.id),
      ).toStrictEqual(["name", "start", "end"]);
      expect(
        resolveColumns([], FIELDS).map((column) => column.id),
      ).toStrictEqual(["name", "start", "end"]);
    });

    it("keeps the order of the ids and names a tag root or a tag", () => {
      expect(
        resolveColumns(["simple", "tag:aspect", "end"], FIELDS),
      ).toStrictEqual([
        {
          id: "simple",
          kind: "tag",
          label: "Aspect › Simple",
          name: "Simple",
          prefix: "aspect_simple",
        },
        TAG_COLUMN,
        {
          icon: "calendar-arrow-up",
          id: "end",
          kind: "end",
          label: "End",
        },
      ]);
    });

    it("leaves out an id the data does not have", () => {
      expect(
        resolveColumns(["gone", "name"], FIELDS).map((column) => column.id),
      ).toStrictEqual(["name"]);
    });
  });

  describe(getColumnWidth, () => {
    it("gives each kind of column its width in rem", () => {
      expect(
        getColumnWidth({
          icon: "hash",
          id: "number",
          kind: "number",
          label: "#",
        }),
      ).toBe("4rem");
    });
  });

  describe(getTableWidth, () => {
    it("fills the room, or adds the columns' widths up if more", () => {
      expect(
        getTableWidth([
          { icon: "hash", id: "number", kind: "number", label: "#" },
          { icon: "text", id: "name", kind: "name", label: "Name" },
        ]),
      ).toBe("max(100%, 24rem)");
    });
  });

  it("returns the same functions across a rerender, and builds anew from a changed input", () => {
    const { rerender, result } = renderHook(() => useTable());
    const first = result.current;
    const event = record("a", "2026-03-04T10:00:00.000Z");
    const duration = {
      id: "duration",
      kind: "duration",
      label: "Duration",
    } as const;
    const range = {
      from: "2026-03-04",
      through: "2026-03-05",
      timeZone: "UTC",
    };

    rerender();

    expect(result.current.formatEventDuration).toBe(first.formatEventDuration);
    expect(result.current.getCellText).toBe(first.getCellText);
    expect(result.current.getDayListing).toBe(first.getDayListing);

    replaced.formatDurationSpan = () => "long";
    replaced.formatCalendarDate = () => "2026-03-04";

    try {
      rerender();

      expect(result.current.getCellText).not.toBe(first.getCellText);
      expect(
        result.current.getCellText(
          { ...event, durationMinutes: 60 },
          duration,
          "UTC",
        ),
      ).toBe("long");
      expect(result.current.getDayListing).not.toBe(first.getDayListing);
      expect(result.current.getDayListing(event, range)).toStrictEqual({
        day: "2026-03-04",
        ongoing: false,
      });
    } finally {
      replaced.formatCalendarDate = undefined;
      replaced.formatDurationSpan = undefined;
    }
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useTable());

    expect(result.current).toStrictEqual({
      formatCellTime: expect.any(Function),
      formatEventDuration: expect.any(Function),
      getCellText: expect.any(Function),
      getColumnWidth: expect.any(Function),
      getDayListing: expect.any(Function),
      getTableWidth: expect.any(Function),
      getTagCellEntries: expect.any(Function),
      isPositionColumn: expect.any(Function),
      isTimeColumn: expect.any(Function),
      resolveColumns: expect.any(Function),
    });
  });

  it("writes open edges as ongoing and lists them on the first day shown", () => {
    const open = { ...record("open", "2026-03-04T10:00:00Z"), end: null };
    const range = {
      from: "2026-03-10",
      through: "2026-03-12",
      timeZone: "UTC",
    };

    expect(
      getCellText(open, { id: "end", kind: "end", label: "End" }, "UTC"),
    ).toBe("Ongoing");
    expect(getDayListing(open, range)).toStrictEqual({
      day: "2026-03-10",
      ongoing: true,
    });
    expect(
      getDayListing(
        { ...open, end: new Date("2026-03-20T00:00:00Z"), start: null },
        range,
      ),
    ).toStrictEqual({ day: "2026-03-10", ongoing: true });
  });
});
