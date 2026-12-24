import { afterEach, describe, expect, it, vi } from "vitest";

import { setViewportWidth } from "../../../../../../../../../testing/browser/viewport";

import {
  LAYOUT_LABELS,
  LAYOUT_NAMES,
  LAYOUT_PERIODS,
} from "./layout-names.constants";
import {
  isMetricLayout,
  parseLayoutName,
  readOpeningLayout,
  toLowerText,
} from "./layout-names.utilities";

describe("layout-names utilities", () => {
  describe(readOpeningLayout, () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("is the layout the link names, at any width", () => {
      setViewportWidth(375);

      expect(readOpeningLayout("charts")).toBe("charts");
    });

    it("is the month on a wide page and the table on a phone, for a link naming none", () => {
      setViewportWidth(1280);

      expect(readOpeningLayout(undefined)).toBe("calendar-month");

      setViewportWidth(375);

      expect(readOpeningLayout(undefined)).toBe("table");
    });

    it("is none where there is no page to measure", () => {
      vi.stubGlobal("matchMedia", undefined);

      expect(readOpeningLayout(undefined)).toBeUndefined();
    });
  });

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

    it("reads a name in capitals, and nothing from what is no text", () => {
      expect(parseLayoutName("CHARTS")).toBe("charts");
      expect(parseLayoutName(3)).toBeUndefined();
      expect(toLowerText("Mixed")).toBe("mixed");
      expect(toLowerText(3)).toBe(3);
    });

    it("names them for the toolbar and for an empty notice", () => {
      expect(LAYOUT_LABELS.charts).toBe("Charts");
      expect(LAYOUT_LABELS.totals).toBe("Totals");
      expect(LAYOUT_PERIODS.charts).toBe("in these days");
      expect(LAYOUT_PERIODS.totals).toBe("in these days");
    });
  });
});
