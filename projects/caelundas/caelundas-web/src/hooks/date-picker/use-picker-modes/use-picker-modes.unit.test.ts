import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickerModes } from "./use-picker-modes";

const { getLayoutHint, isGridMode, listOfferedModes, resolveMode } = renderHook(
  () => usePickerModes(),
).result.current;

describe(usePickerModes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickerModes());

    expect(result.current).toStrictEqual({
      getLayoutHint: expect.any(Function) as unknown,
      isGridMode: expect.any(Function) as unknown,
      listOfferedModes: expect.any(Function) as unknown,
      resolveMode: expect.any(Function) as unknown,
    });
  });

  describe(isGridMode, () => {
    it("tells grid modes from day modes", () => {
      expect(isGridMode("month")).toBe(true);
      expect(isGridMode("week")).toBe(false);
      expect(isGridMode("day")).toBe(false);
    });
  });

  describe(listOfferedModes, () => {
    it("offers every mode to the day, table and timeline layouts", () => {
      const all = ["day", "week", "month", "quarter", "half-year", "year"];

      expect(listOfferedModes("day")).toStrictEqual(all);
      expect(listOfferedModes("table")).toStrictEqual(all);
      expect(listOfferedModes("charts")).toStrictEqual(all);
      expect(listOfferedModes("totals")).toStrictEqual(all);
      expect(listOfferedModes("timeline")).toStrictEqual(all);
    });

    it("drops the modes finer than the week and month layouts", () => {
      expect(listOfferedModes("week")).toStrictEqual([
        "week",
        "month",
        "quarter",
        "half-year",
        "year",
      ]);
      expect(listOfferedModes("month")).toStrictEqual([
        "month",
        "quarter",
        "half-year",
        "year",
      ]);
    });
  });

  describe(resolveMode, () => {
    it("falls back to the smallest offered mode", () => {
      expect(resolveMode("day", "month")).toBe("month");
      expect(resolveMode("day", "week")).toBe("week");
      expect(resolveMode("quarter", "month")).toBe("quarter");
      expect(resolveMode("day", "table")).toBe("day");
    });
  });

  describe(getLayoutHint, () => {
    it("says a layout shows the unit of the start of a longer span", () => {
      expect(getLayoutHint("month", "quarter")).toBe(
        "The month view shows the month of the start.",
      );
      expect(getLayoutHint("week", "month")).toBe(
        "The week view shows the week of the start.",
      );
      expect(getLayoutHint("month", "month")).toBeUndefined();
      expect(getLayoutHint("table", "year")).toBeUndefined();
    });
  });
});
