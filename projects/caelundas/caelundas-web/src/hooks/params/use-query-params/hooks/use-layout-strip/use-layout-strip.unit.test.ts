import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLayoutStrip } from "./use-layout-strip";

import type { UseCalendarDisplayResult } from "../../../../calendar/use-calendar-display/use-calendar-display.types";
import type { LayoutName } from "../../../../layout/use-layout-params/layout-names.types";
import type { UseLayoutStripResult } from "./use-layout-strip.types";

const handlers = vi.hoisted(() => ({
  handleColorsChange: vi.fn<(enabled: boolean) => void>(),
  handleCompareChange: vi.fn<(enabled: boolean) => void>(),
  handleLayoutChange: vi.fn<(layout: string) => void>(),
  handleScaleChange: vi.fn<(scale: string) => void>(),
  handleSymbolsChange: vi.fn<(symbols: string) => void>(),
}));

vi.mock(
  import("../../../../calendar/use-calendar-display/use-calendar-display"),
  () => ({
    useCalendarDisplay: () =>
      ({
        handlers,
        state: {
          colors: true,
          compare: false,
          scale: "month",
          symbols: "glyphs",
        },
      }) as unknown as UseCalendarDisplayResult,
  }),
);

/**
 * Renders the hook for a layout, in UTC.
 */
function render(layout: LayoutName): { current: UseLayoutStripResult } {
  return renderHook(() => useLayoutStrip({ layout, timeZone: "UTC" })).result;
}

const ANY_ARRAY: unknown = expect.any(Array);
const ANY_FUNCTION: unknown = expect.any(Function);

describe(useLayoutStrip, () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutStrip({ layout: "table", timeZone: "UTC" }),
    );

    expect(result.current).toStrictEqual({
      expanded: ANY_ARRAY,
      handleExpandedChange: ANY_FUNCTION,
      handleValueChange: ANY_FUNCTION,
      items: ANY_ARRAY,
      selectable: ANY_FUNCTION,
      value: ANY_ARRAY,
    });
  });

  it("lists the layouts as radios, the timeline's scales nested beneath it only", () => {
    const { items } = render("table").current;

    expect(items.every((item) => item.radio)).toBe(true);
    expect(items.map((item) => item.label)).toStrictEqual([
      "Month",
      "Week",
      "Day",
      "Timeline",
      "Table",
      "Charts",
      "Totals",
    ]);
    expect(items.map((item) => item.value)).toStrictEqual([
      "calendar:month",
      "calendar:week",
      "calendar:day",
      "calendar:timeline",
      "calendar:table",
      "calendar:charts",
      "calendar:totals",
    ]);

    const timeline = items.find((item) => item.value === "calendar:timeline");

    expect(timeline?.children?.map((item) => item.value)).toStrictEqual([
      "scale:day",
      "scale:week",
      "scale:month",
      "scale:year",
    ]);
    expect(timeline?.children?.every((item) => item.radio)).toBe(true);
    expect(items.filter((item) => item.children !== undefined)).toHaveLength(1);
  });

  it("describes and draws an icon on every row", () => {
    const { items } = render("table").current;
    const rows = [...items, ...items.flatMap((item) => item.children ?? [])];

    for (const row of rows) {
      expect(row.description).toBeDefined();
      expect(row.icon).toBeDefined();
    }
  });

  it("lets every row be picked, the timeline's branch too", () => {
    expect(render("table").current.selectable()).toBe(true);
  });

  it("ticks the layout, with the scale only on the timeline", () => {
    expect(render("timeline").current.value).toStrictEqual([
      "calendar:timeline",
      "scale:month",
    ]);
    expect(render("table").current.value).toStrictEqual(["calendar:table"]);
  });

  it("forces the timeline open only while it is the layout, once", () => {
    const timeline = renderHook(() =>
      useLayoutStrip({ layout: "timeline", timeZone: "UTC" }),
    );

    act(() => {
      timeline.result.current.handleExpandedChange([
        "branch:x",
        "calendar:timeline",
      ]);
    });

    expect(timeline.result.current.expanded).toStrictEqual([
      "branch:x",
      "calendar:timeline",
    ]);
    expect(render("table").current.expanded).toStrictEqual([]);
  });

  it("leaves the user's branches alone under another layout", () => {
    const table = renderHook(() =>
      useLayoutStrip({ layout: "table", timeZone: "UTC" }),
    );

    act(() => {
      table.result.current.handleExpandedChange(["branch:x"]);
    });

    expect(table.result.current.expanded).toStrictEqual(["branch:x"]);
  });

  it("sets the layout a row names, and ignores one it does not know", () => {
    const strip = render("timeline");

    strip.current.handleValueChange([
      "calendar:timeline",
      "scale:month",
      "calendar:week",
    ]);

    expect(handlers.handleLayoutChange).toHaveBeenCalledWith("week");

    handlers.handleLayoutChange.mockClear();
    strip.current.handleValueChange([
      "calendar:timeline",
      "scale:month",
      "calendar:narnia",
    ]);

    expect(handlers.handleLayoutChange).not.toHaveBeenCalled();
  });

  it("sets the scale, showing the timeline first from another layout", () => {
    render("timeline").current.handleValueChange([
      "calendar:timeline",
      "scale:month",
      "scale:year",
    ]);

    expect(handlers.handleScaleChange).toHaveBeenCalledWith("year");
    expect(handlers.handleLayoutChange).not.toHaveBeenCalled();

    render("table").current.handleValueChange(["calendar:table", "scale:week"]);

    expect(handlers.handleLayoutChange).toHaveBeenCalledWith("timeline");
    expect(handlers.handleScaleChange).toHaveBeenLastCalledWith("week");
  });

  it("ignores a scale it does not know, and a leaf that is neither", () => {
    render("timeline").current.handleValueChange([
      "calendar:timeline",
      "scale:month",
      "scale:narnia",
    ]);
    render("timeline").current.handleValueChange([
      "calendar:timeline",
      "scale:month",
      "colors",
    ]);

    expect(handlers.handleScaleChange).not.toHaveBeenCalled();
    expect(handlers.handleLayoutChange).not.toHaveBeenCalled();
  });
});
