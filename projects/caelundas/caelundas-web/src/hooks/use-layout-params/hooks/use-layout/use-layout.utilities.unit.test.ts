import { describe, expect, it } from "vitest";

import {
  toCompareChange,
  toDayOpenChange,
  toLayoutChange,
  toScaleChange,
} from "./use-layout.utilities";

describe("use-layout utilities", () => {
  describe(toCompareChange, () => {
    it("writes the comparison when on and leaves it out when off", () => {
      expect(toCompareChange(true)).toStrictEqual({ "layout.compare": true });
      expect(toCompareChange(false)).toStrictEqual({
        "layout.compare": undefined,
      });
    });
  });

  describe(toDayOpenChange, () => {
    it("names the layout and day, dropping the all-day state, the extra days and the page", () => {
      expect(toDayOpenChange("week", "2026-03-12")).toStrictEqual({
        layout: "week",
        "layout.ad": undefined,
        "layout.date": "2026-03-12",
        "layout.days": undefined,
        page: undefined,
      });
    });
  });

  describe(toLayoutChange, () => {
    it("names the layout, dropping the all-day state, the extra days and the page", () => {
      expect(toLayoutChange("table")).toStrictEqual({
        layout: "table",
        "layout.ad": undefined,
        "layout.days": undefined,
        page: undefined,
      });
    });
  });

  describe(toScaleChange, () => {
    it("writes the scale", () => {
      expect(toScaleChange("week")).toStrictEqual({ "layout.scale": "week" });
    });
  });
});
