import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventGroupTime } from "./use-event-group-time";

const { formatTimeKey } = renderHook(() => useEventGroupTime()).result.current;

describe(useEventGroupTime, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroupTime());

    expect(result.current).toStrictEqual({
      formatTimeKey: expect.any(Function),
    });
  });

  describe("formatTimeKey", () => {
    it("formats valid canonical time keys across all periods and edges and leaves non-time keys unchanged", () => {
      expect(formatTimeKey("year-2026")).toBe("2026");
      expect(formatTimeKey("month-2026-03")).toBe("March 2026");
      expect(formatTimeKey("end-month-2026-04")).toBe("April 2026");
      expect(formatTimeKey("week-2026-03-01")).toBe("Week of March 1, 2026");
      expect(formatTimeKey("day-2026-03-04")).toBe("Wednesday, March 4, 2026");
      expect(formatTimeKey("decade-1990")).toBe("1990s");
      expect(formatTimeKey("end-century-2000")).toBe("2000s");
      expect(formatTimeKey("weekday-3")).toBe("Wednesday");
      expect(formatTimeKey("end-weekday-0")).toBe("Sunday");
      expect(formatTimeKey("hour-00")).toBe("12 AM");
      expect(formatTimeKey("end-hour-00")).toBe("12 AM");
      expect(formatTimeKey("hour-15")).toBe("3 PM");
      expect(formatTimeKey("end-hour-12")).toBe("12 PM");
      expect(formatTimeKey("day_solstice")).toBe("day_solstice");
      expect(formatTimeKey("body-mars")).toBe("body-mars");
    });
  });

  describe("a key from the event's own start", () => {
    it("heads a weekday no week has with its own key, and leaves an unknown key whole", () => {
      expect(formatTimeKey("weekday-9")).toBe("weekday-9");
      expect(formatTimeKey("color_red")).toBe("color_red");
    });
  });
});
