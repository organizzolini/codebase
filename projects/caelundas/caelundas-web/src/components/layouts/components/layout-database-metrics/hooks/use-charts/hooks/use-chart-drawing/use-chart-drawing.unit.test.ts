import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createChartBar } from "../../../../../../../../../testing/metrics/chart-bars";

import { useChartDrawing } from "./use-chart-drawing";

const {
  findBarClassName,
  findPreviousPaint,
  findSeriesPaint,
  isMonochrome,
  truncateChartLabel,
} = renderHook(() => useChartDrawing()).result.current;

describe(useChartDrawing, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartDrawing());

    expect(result.current).toStrictEqual({
      findBarClassName: expect.anything(),
      findPreviousPaint: expect.anything(),
      findSeriesPaint: expect.anything(),
      isMonochrome: expect.anything(),
      truncateChartLabel: expect.anything(),
    });
  });

  it("pulses a bar's shape only while its group waits for its contents", () => {
    expect(findBarClassName(createChartBar({ pending: true }))).toBe(
      "animate-pulse",
    );
    expect(findBarClassName(createChartBar({ pending: false }))).toBe("");
    expect(findBarClassName(undefined)).toBe("");
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useChartDrawing());
    const first = result.current;

    rerender();

    expect(result.current.findPreviousPaint).toBe(first.findPreviousPaint);
    expect(result.current.findSeriesPaint).toBe(first.findSeriesPaint);
    expect(result.current.isMonochrome).toBe(first.isMonochrome);
    expect(result.current.truncateChartLabel).toBe(first.truncateChartLabel);
  });

  describe(findSeriesPaint, () => {
    it("paints a bar in its color, else the default", () => {
      expect(findSeriesPaint("red", false)).toStrictEqual({ fill: "red" });
      expect(findSeriesPaint("red", true)).not.toStrictEqual({ fill: "red" });
    });
  });

  describe(findPreviousPaint, () => {
    it("paints the previous bar muted, else black", () => {
      expect(findPreviousPaint(false).fill).toBe("var(--muted-foreground)");
      expect(findPreviousPaint(true).fillOpacity).toBe(0.4);
    });
  });

  describe(isMonochrome, () => {
    it("is true only where no bar has a color", () => {
      const plain = createChartBar({ color: undefined });

      expect(isMonochrome([plain])).toBe(true);
      expect(isMonochrome([plain, createChartBar()])).toBe(false);
    });
  });

  describe(truncateChartLabel, () => {
    it("keeps a short label and gives an empty one for none", () => {
      expect(truncateChartLabel("short")).toBe("short");
      expect(truncateChartLabel()).toBe("");
    });
  });
});
