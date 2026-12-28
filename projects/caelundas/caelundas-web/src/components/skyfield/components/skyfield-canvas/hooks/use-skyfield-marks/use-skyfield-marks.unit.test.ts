import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldFrame } from "../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldMarks } from "./use-skyfield-marks";

const {
  computeMarkScale,
  computeStrokeScale,
  resolveSkyfieldIconFiles,
  scaleStroke,
  shapeCurves,
  splitEventLabelSymbols,
} = renderHook(() => useSkyfieldMarks()).result.current;

describe(useSkyfieldMarks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldMarks());

    expect(result.current).toStrictEqual({
      computeMarkScale: expect.any(Function) as unknown,
      computeStrokeScale: expect.any(Function) as unknown,
      resolveSkyfieldIconFiles: expect.any(Function) as unknown,
      scaleStroke: expect.any(Function) as unknown,
      shapeCurves: expect.any(Function) as unknown,
      splitEventLabelSymbols: expect.any(Function) as unknown,
    });
  });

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

      expect(computeStrokeScale(frame)).toBe(1);
      expect(
        computeStrokeScale({
          ...frame,
          tuning: { backdrop: createSkyfieldFrame(), inner: 0, outer: 1 },
        }),
      ).toBe(0.5);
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

    it("draws the file given in place of the symbol", () => {
      expect(
        resolveSkyfieldIconFiles("⭐⭐", "quintuple-stellium-icon.svg"),
      ).toMatchObject([{ file: "quintuple-stellium-icon.svg" }]);
      expect(resolveSkyfieldIconFiles("⭐")).toMatchObject([
        { file: "pentagram-icon.svg" },
      ]);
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
