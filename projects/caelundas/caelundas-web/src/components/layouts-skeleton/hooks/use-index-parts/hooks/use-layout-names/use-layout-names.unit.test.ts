import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  LAYOUT_LABELS,
  LAYOUT_NAMES,
  LAYOUT_PERIODS,
  SKYFIELD_PROJECTIONS,
  TIMELINE_SCALES,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";

import { useLayoutNames } from "./use-layout-names";

describe(useLayoutNames, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutNames());

    expect(result.current).toStrictEqual({
      getDefaultLayout: expect.any(Function),
      readLayoutOption: expect.any(Function),
      toEventCalendarView: expect.any(Function),
      toLayoutOptionSlug: expect.any(Function),
    });
  });

  it("shows the table at a phone's width and the month on anything wider", () => {
    const { getDefaultLayout } = renderHook(() => useLayoutNames()).result
      .current;

    expect(getDefaultLayout(false)).toBe("table");
    expect(getDefaultLayout(true)).toBe("calendar-month");
  });

  it("names the calendar's own view", () => {
    const { toEventCalendarView } = renderHook(() => useLayoutNames()).result
      .current;

    expect(toEventCalendarView("calendar-week")).toBe("week");
  });

  describe("readLayoutOption", () => {
    const { readLayoutOption, toLayoutOptionSlug } = renderHook(() =>
      useLayoutNames(),
    ).result.current;

    it.each(TIMELINE_SCALES)("reads the timeline's %s back", (scale) => {
      const slug = toLayoutOptionSlug({ layout: "timeline", scale });

      expect(slug).toBe(`timeline-${scale}`);
      expect(readLayoutOption(slug)).toStrictEqual({
        layout: "timeline",
        scale,
      });
    });

    it.each(SKYFIELD_PROJECTIONS)(
      "reads the skyfield's $label back",
      ({ name }) => {
        const pick = { layout: "skyfield", projection: name } as const;

        expect(toLayoutOptionSlug(pick)).toBe(`skyfield-${name}`);
        expect(readLayoutOption(`skyfield-${name}`)).toStrictEqual(pick);
      },
    );

    it("reads any other row as its layout, with no scale or projection", () => {
      expect(
        toLayoutOptionSlug({
          layout: "calendar-week",
          projection: "mercator",
          scale: "week",
        }),
      ).toBe("calendar-week");
      expect(readLayoutOption("calendar-week")).toStrictEqual({
        layout: "calendar-week",
      });
    });

    it("reads the List, the Grid, the Charts and the Totals, after the table", () => {
      expect(readLayoutOption("list").layout).toBe("list");
      expect(readLayoutOption("grid").layout).toBe("grid");
      expect(readLayoutOption("charts").layout).toBe("charts");
      expect(readLayoutOption("totals").layout).toBe("totals");
      expect(
        LAYOUT_NAMES.slice(LAYOUT_NAMES.indexOf("table")).slice(0, 5),
      ).toStrictEqual(["table", "list", "grid", "charts", "totals"]);
    });

    it("reads nothing from a name in capitals", () => {
      expect(readLayoutOption("CHARTS").layout).toBeUndefined();
    });

    it("names them for the toolbar and for an empty notice", () => {
      expect(LAYOUT_LABELS.charts).toBe("Charts");
      expect(LAYOUT_LABELS.totals).toBe("Totals");
      expect(LAYOUT_PERIODS.charts).toBe("in these days");
      expect(LAYOUT_PERIODS.totals).toBe("in these days");
    });
  });
});
