import { describe, expect, it } from "vitest";

import {
  LAYOUT_LABELS,
  LAYOUT_NAMES,
  LAYOUT_PERIODS,
} from "./layout-names.constants";
import {
  isMetricLayout,
  parseLayoutName,
  toEventCalendarView,
} from "./layout-names.utilities";

describe("calendar-views utilities", () => {
  describe(isMetricLayout, () => {
    it("is true for the Charts and the Totals only", () => {
      expect(LAYOUT_NAMES.filter((view) => isMetricLayout(view))).toStrictEqual(
        ["charts", "totals"],
      );
    });

    it("is false for no view", () => {
      expect(isMetricLayout(undefined)).toBe(false);
    });
  });

  describe(parseLayoutName, () => {
    it("reads the Charts and the Totals, after the table", () => {
      expect(parseLayoutName("charts")).toBe("charts");
      expect(parseLayoutName("totals")).toBe("totals");
      expect(LAYOUT_NAMES.indexOf("charts")).toBe(
        LAYOUT_NAMES.indexOf("table") + 1,
      );
    });

    it("names them for the toolbar and for an empty notice", () => {
      expect(LAYOUT_LABELS.charts).toBe("Charts");
      expect(LAYOUT_LABELS.totals).toBe("Totals");
      expect(LAYOUT_PERIODS.charts).toBe("in these days");
      expect(LAYOUT_PERIODS.totals).toBe("in these days");
    });
  });

  describe(toEventCalendarView, () => {
    it("names the calendar's own view", () => {
      expect(toEventCalendarView("week")).toBe("week");
    });
  });
});
