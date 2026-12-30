import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAllDay } from "./use-all-day";

const { formatAllDayLabel, formatAllWeekLabel } = renderHook(() => useAllDay())
  .result.current;

describe(useAllDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDay());

    expect(result.current).toStrictEqual({
      formatAllDayLabel: expect.anything(),
      formatAllWeekLabel: expect.anything(),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useAllDay());
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });

  describe("formatAllDayLabel", () => {
    it("names one day by its date and several by the first and last", () => {
      expect(formatAllDayLabel(["2026-12-04"])).toBe("Dec 4");
      expect(
        formatAllDayLabel(["2026-12-13", "2026-12-14", "2026-12-19"]),
      ).toBe("Dec 13-19");
      expect(formatAllDayLabel([])).toBeUndefined();
    });

    it("names both months of a week that spans two", () => {
      expect(formatAllDayLabel(["2026-11-29", "2026-12-05"])).toBe(
        "Nov 29-Dec 5",
      );
      expect(formatAllDayLabel(["2026-12-27", "2027-01-02"])).toBe(
        "Dec 27-Jan 2",
      );
    });
  });

  describe("formatAllWeekLabel", () => {
    it("names the week by its number", () => {
      expect(formatAllWeekLabel(["2026-11-29", "2026-12-05"])).toBe("W49");
      expect(formatAllWeekLabel([])).toBeUndefined();
    });
  });
});
