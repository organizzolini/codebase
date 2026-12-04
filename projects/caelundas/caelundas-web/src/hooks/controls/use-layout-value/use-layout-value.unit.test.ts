import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutValue } from "./use-layout-value";

import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";

/**
 * Applies a leaf from a view, returning the handlers it called.
 */
function apply(
  leaf: string,
  view: CalendarViewName = "timeline",
): UseCalendarDisplayResult["handlers"] {
  const handlers: UseCalendarDisplayResult["handlers"] = {
    handleColorsChange: vi.fn<(enabled: boolean) => void>(),
    handleCompareChange: vi.fn<(enabled: boolean) => void>(),
    handleScaleChange: vi.fn<() => void>(),
    handleSymbolsChange: vi.fn<() => void>(),
    handleViewChange: vi.fn<() => void>(),
  };

  applyLayoutLeaf(leaf, { handlers, view });

  return handlers;
}

const { applyLayoutLeaf, toForcedBranches, toLayoutValue, toOpenBranches } =
  renderHook(() => useLayoutValue()).result.current;

describe(useLayoutValue, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutValue());

    expect(result.current).toStrictEqual({
      applyLayoutLeaf: expect.any(Function) as unknown,
      toForcedBranches: expect.any(Function) as unknown,
      toLayoutValue: expect.any(Function) as unknown,
      toOpenBranches: expect.any(Function) as unknown,
    });
  });

  describe(toLayoutValue, () => {
    it("ticks the layout, with the scale only on the timeline", () => {
      expect(toLayoutValue("timeline", "month")).toStrictEqual([
        "calendar:timeline",
        "scale:month",
      ]);
      expect(toLayoutValue("table", "month")).toStrictEqual(["calendar:table"]);
    });
  });

  describe(toForcedBranches, () => {
    it("forces the timeline open only while it is the layout", () => {
      expect(toForcedBranches("timeline")).toStrictEqual(["calendar:timeline"]);
      expect(toForcedBranches("table")).toStrictEqual([]);
      expect(toForcedBranches("month")).toStrictEqual([]);
    });
  });

  describe(toOpenBranches, () => {
    it("adds the forced branch to the ones the user opened, once", () => {
      expect(toOpenBranches(["branch:x"], "timeline")).toStrictEqual([
        "branch:x",
        "calendar:timeline",
      ]);
      expect(toOpenBranches(["calendar:timeline"], "timeline")).toStrictEqual([
        "calendar:timeline",
      ]);
    });

    it("leaves the user's branches alone under another layout", () => {
      expect(toOpenBranches(["branch:x"], "table")).toStrictEqual(["branch:x"]);
    });
  });

  describe(applyLayoutLeaf, () => {
    it("sets the calendar view, and ignores one it does not know", () => {
      expect(apply("calendar:week").handleViewChange).toHaveBeenCalledWith(
        "week",
      );
      expect(apply("calendar:narnia").handleViewChange).not.toHaveBeenCalled();
    });

    it("sets the scale", () => {
      expect(apply("scale:year").handleScaleChange).toHaveBeenCalledWith(
        "year",
      );
    });

    it("switches to the timeline when a scale is picked from another layout", () => {
      const handlers = apply("scale:week", "table");

      expect(handlers.handleViewChange).toHaveBeenCalledWith("timeline");
      expect(handlers.handleScaleChange).toHaveBeenCalledWith("week");
      expect(apply("scale:week").handleViewChange).not.toHaveBeenCalled();
    });

    it("ignores a scale it does not know, and a leaf that is neither", () => {
      expect(apply("scale:narnia").handleScaleChange).not.toHaveBeenCalled();
      expect(apply("colors").handleViewChange).not.toHaveBeenCalled();
    });
  });
});
