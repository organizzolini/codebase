import { describe, expect, it } from "vitest";

import {
  toAllDayChange,
  toColorsChange,
  toSymbolsChange,
} from "./use-displaying.utilities";

describe("use-displaying utilities", () => {
  describe(toAllDayChange, () => {
    it("writes the contracted and expanded rows, and leaves the groups out", () => {
      expect(toAllDayChange("contracted")).toStrictEqual({ "layout.ad": "c" });
      expect(toAllDayChange("expanded")).toStrictEqual({ "layout.ad": "e" });
      expect(toAllDayChange("grouped")).toStrictEqual({
        "layout.ad": undefined,
      });
    });
  });

  describe(toColorsChange, () => {
    it("writes colors off and leaves them out when on", () => {
      expect(toColorsChange(false)).toStrictEqual({ "layout.colors": false });
      expect(toColorsChange(true)).toStrictEqual({
        "layout.colors": undefined,
      });
    });
  });

  describe(toSymbolsChange, () => {
    it("writes the emojis and leaves the icons out", () => {
      expect(toSymbolsChange("emojis")).toStrictEqual({
        "layout.symbols": "emojis",
      });
      expect(toSymbolsChange("glyphs")).toStrictEqual({
        "layout.symbols": undefined,
      });
    });
  });
});
