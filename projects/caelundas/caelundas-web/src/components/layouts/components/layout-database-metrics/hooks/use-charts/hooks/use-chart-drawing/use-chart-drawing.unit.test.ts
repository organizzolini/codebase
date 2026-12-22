import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createChartBar,
  createChartSegment,
} from "../../../../../../../../../testing/metrics/chart-bars";

import { useChartDrawing } from "./use-chart-drawing";

const {
  findBarClassName,
  findChartSegment,
  findPreviousPaint,
  findSeriesPaint,
  isMonochrome,
  limitTooltipRows,
  listChartSeries,
  truncateChartLabel,
} = renderHook(() => useChartDrawing()).result.current;

describe(useChartDrawing, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartDrawing());

    expect(result.current).toStrictEqual({
      findBarClassName: expect.anything(),
      findChartSegment: expect.anything(),
      findPreviousPaint: expect.anything(),
      findSeriesPaint: expect.anything(),
      isMonochrome: expect.anything(),
      limitTooltipRows: expect.anything(),
      listChartSeries: expect.anything(),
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

    expect(result.current.findChartSegment).toBe(first.findChartSegment);
    expect(result.current.findPreviousPaint).toBe(first.findPreviousPaint);
    expect(result.current.findSeriesPaint).toBe(first.findSeriesPaint);
    expect(result.current.isMonochrome).toBe(first.isMonochrome);
    expect(result.current.limitTooltipRows).toBe(first.limitTooltipRows);
    expect(result.current.listChartSeries).toBe(first.listChartSeries);
    expect(result.current.truncateChartLabel).toBe(first.truncateChartLabel);
  });

  describe(findChartSegment, () => {
    it("finds the piece at a position, none past the last", () => {
      const bar = createChartBar({ segments: [createChartSegment()] });

      expect(findChartSegment(bar, 0)).toBe(bar.segments[0]);
      expect(findChartSegment(bar, 1)).toBeUndefined();
      expect(findChartSegment(bar)).toBeUndefined();
    });
  });

  describe(findSeriesPaint, () => {
    it("paints a piece in its color, else the default", () => {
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
    it("is true only where no bar nor piece has a color", () => {
      const plain = createChartBar({
        color: undefined,
        segments: [createChartSegment({ color: undefined })],
      });
      const colored = createChartBar({ color: "red" });

      expect(isMonochrome([plain])).toBe(true);
      expect(isMonochrome([plain, colored])).toBe(false);
    });
  });

  describe(limitTooltipRows, () => {
    it("shows every row of a short list", () => {
      expect(limitTooltipRows([{ name: "a" }])).toStrictEqual({
        hidden: 0,
        shown: [{ name: "a" }],
      });
      expect(limitTooltipRows(undefined)).toStrictEqual({
        hidden: 0,
        shown: [],
      });
    });
  });

  describe(listChartSeries, () => {
    it("lists one series per stack position of the tallest bar", () => {
      const bar = createChartBar({
        segments: [createChartSegment(), createChartSegment()],
      });

      expect(listChartSeries([bar])).toStrictEqual([0, 1]);
    });
  });

  describe(truncateChartLabel, () => {
    it("keeps a short label and gives an empty one for none", () => {
      expect(truncateChartLabel("short")).toBe("short");
      expect(truncateChartLabel()).toBe("");
    });
  });
});
