import { afterEach, describe, expect, it, vi } from "vitest";

import { setViewportWidth } from "../../../../../testing/browser/viewport";

import { LAYOUT_NAMES } from "./layout-names.constants";
import {
  isDatabaseLayout,
  isMetricLayout,
  isPagedLayout,
  readOpeningLayout,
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

  describe(isPagedLayout, () => {
    it("is true for the Table, the List and the Grid only", () => {
      expect(LAYOUT_NAMES.filter((view) => isPagedLayout(view))).toStrictEqual([
        "table",
        "list",
        "grid",
      ]);
    });

    it("is false for no view", () => {
      expect(isPagedLayout(undefined)).toBe(false);
    });
  });

  describe(isDatabaseLayout, () => {
    it("is true for every Database layout", () => {
      expect(
        LAYOUT_NAMES.filter((view) => isDatabaseLayout(view)),
      ).toStrictEqual(["table", "list", "grid", "charts", "totals"]);
    });
  });
});
