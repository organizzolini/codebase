import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  LAYOUT_LABELS,
  LAYOUT_NAMES,
  LAYOUT_PERIODS,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";

import { useLayoutNames } from "./use-layout-names";

describe(useLayoutNames, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutNames());

    expect(result.current).toStrictEqual({
      getDefaultLayout: expect.any(Function),
      parseLayoutName: expect.any(Function),
      toEventCalendarView: expect.any(Function),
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

  describe("parseLayoutName", () => {
    const { parseLayoutName } = renderHook(() => useLayoutNames()).result
      .current;

    it("reads the Charts and the Totals, after the table", () => {
      expect(parseLayoutName("charts")).toBe("charts");
      expect(parseLayoutName("totals")).toBe("totals");
      expect(LAYOUT_NAMES.indexOf("charts")).toBe(
        LAYOUT_NAMES.indexOf("table") + 1,
      );
    });

    it("reads nothing from a name in capitals or from what is no text", () => {
      expect(parseLayoutName("CHARTS")).toBeUndefined();
      expect(parseLayoutName(3)).toBeUndefined();
    });

    it("names them for the toolbar and for an empty notice", () => {
      expect(LAYOUT_LABELS.charts).toBe("Charts");
      expect(LAYOUT_LABELS.totals).toBe("Totals");
      expect(LAYOUT_PERIODS.charts).toBe("in these days");
      expect(LAYOUT_PERIODS.totals).toBe("in these days");
    });
  });
});
