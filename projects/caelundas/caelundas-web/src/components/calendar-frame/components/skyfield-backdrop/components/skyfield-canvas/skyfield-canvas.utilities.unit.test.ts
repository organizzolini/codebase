import { describe, expect, it } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldStyle,
} from "../../../../../../../testing/browser/skyfield-scene";

import {
  computeMarkScale,
  computeStrokeScale,
  resolveSkyfieldIconFiles,
  scaleStroke,
  shapeCurves,
  splitEventLabelSymbols,
} from "./skyfield-canvas.utilities";

describe("skyfield canvas utilities", () => {
  describe(computeMarkScale, () => {
    it("holds a mark's size within its bounds", () => {
      expect(computeMarkScale(1)).toBe(1);
      expect(computeMarkScale(0.1)).toBeCloseTo(0.24);
      expect(computeMarkScale(4)).toBeCloseTo(1.8);
    });
  });

  describe(computeStrokeScale, () => {
    it("shrinks lines with the tuning view alone", () => {
      const frame = createSkyfieldFrame({ zoom: 0.5 });

      expect(
        computeStrokeScale(frame, createSkyfieldStyle({ tuning: true })),
      ).toBe(0.5);
      expect(computeStrokeScale(frame, createSkyfieldStyle())).toBe(1);
    });
  });

  describe(scaleStroke, () => {
    it("scales the width and dash", () => {
      expect(
        scaleStroke(
          { alpha: 0.2, color: "#123456", dash: [6, 4], width: 2 },
          0.5,
        ),
      ).toMatchObject({ dash: [3, 2], width: 1 });
    });
  });

  describe(shapeCurves, () => {
    it("leaves out a curve that meets no canvas", () => {
      const stroke = { alpha: 1, color: "#000000", width: 1 };
      const curve = { row: {}, runs: [] };

      expect(
        shapeCurves(
          [
            { ...curve, visible: true },
            { ...curve, visible: false },
          ],
          stroke,
        ),
      ).toStrictEqual([{ kind: "path", runs: [], stroke }]);
    });
  });

  describe(resolveSkyfieldIconFiles, () => {
    it("resolves single, composite, variation-selector, and unknown symbols to icon files", () => {
      expect(resolveSkyfieldIconFiles("☀\uFE0F")).toStrictEqual([
        expect.objectContaining({ file: "sun-icon.svg" }),
      ]);
      expect(resolveSkyfieldIconFiles("🌚")).toStrictEqual([
        expect.objectContaining({ file: "moon-icon.svg" }),
        expect.objectContaining({ file: "apoapsis-icon.svg" }),
      ]);
      expect(resolveSkyfieldIconFiles("?")).toStrictEqual([]);
    });
  });

  describe(splitEventLabelSymbols, () => {
    it("splits leading event symbols from English event labels", () => {
      expect(splitEventLabelSymbols("♃↩️ Jupiter Retrograde")).toStrictEqual({
        label: "Jupiter Retrograde",
        symbols: "♃↩️",
      });
      expect(splitEventLabelSymbols("Total Solar Eclipse")).toStrictEqual({
        label: "Total Solar Eclipse",
        symbols: "",
      });
    });
  });
});
