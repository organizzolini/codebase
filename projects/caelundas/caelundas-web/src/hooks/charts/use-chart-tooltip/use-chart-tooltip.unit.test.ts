import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createChartBar,
  createChartSegment,
} from "../../../../testing/chart-bars";

import { useChartTooltip } from "./use-chart-tooltip";

const {
  findChartSegment,
  limitTooltipRows,
  listChartSeries,
  truncateChartLabel,
} = renderHook(() => useChartTooltip()).result.current;

describe(useChartTooltip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartTooltip());

    expect(result.current).toStrictEqual({
      findChartSegment: expect.any(Function) as unknown,
      limitTooltipRows: expect.any(Function) as unknown,
      listChartSeries: expect.any(Function) as unknown,
      truncateChartLabel: expect.any(Function) as unknown,
    });
  });

  describe(truncateChartLabel, () => {
    it("keeps a short label and cuts a long one with an ellipsis", () => {
      expect(truncateChartLabel("Mars")).toBe("Mars");
      expect(truncateChartLabel()).toBe("");
      expect(truncateChartLabel("A very long group label")).toBe(
        "A very long g…",
      );
    });
  });

  describe(listChartSeries, () => {
    it("lists one series for each position of the tallest stack, however many ids there are", () => {
      const first = createChartBar();
      const second = createChartBar({
        segments: [
          createChartSegment({ id: "two" }),
          createChartSegment({ id: "three" }),
          createChartSegment({ id: "four" }),
        ],
      });

      expect(listChartSeries([first, second])).toStrictEqual([0, 1, 2]);
      expect(listChartSeries([])).toStrictEqual([]);
    });
  });

  describe(findChartSegment, () => {
    it("is the piece at a position, or nothing where the bar has fewer", () => {
      const bar = createChartBar();

      expect(findChartSegment(bar, 1)?.label).toBe("Two");
      expect(findChartSegment(bar, 5)).toBeUndefined();
      expect(findChartSegment(bar)).toBeUndefined();
      expect(findChartSegment(bar, Number("previous"))).toBeUndefined();
    });
  });

  describe(limitTooltipRows, () => {
    const rows = Array.from({ length: 10 }, (_, index) => ({
      name: String(index),
    }));

    it("keeps the first rows and the previous period's, and counts the rest", () => {
      const { hidden, shown } = limitTooltipRows([
        ...rows,
        { name: "previous" },
      ]);

      expect(shown).toHaveLength(9);
      expect(hidden).toBe(2);
      expect(shown.at(-1)?.name).toBe("previous");
    });

    it("is nothing without rows", () => {
      expect(limitTooltipRows(undefined)).toStrictEqual({
        hidden: 0,
        shown: [],
      });
    });
  });
});
