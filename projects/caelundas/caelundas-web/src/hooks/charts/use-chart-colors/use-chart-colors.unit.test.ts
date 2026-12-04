import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createChartBar,
  createChartSegment,
} from "../../../../testing/chart-bars";

import { useChartColors } from "./use-chart-colors";

import type { MetricGroup } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

const { colorMetricGroups, findPreviousPaint, findSeriesPaint, isMonochrome } =
  renderHook(() => useChartColors()).result.current;

function createGroup(
  id: string,
  values: Record<string, [null | number, null | number]>,
  children?: readonly MetricGroup[],
): MetricGroup {
  return {
    ...(children === undefined ? {} : { children }),
    id,
    key: id.split(":").at(-1) ?? null,
    label: id,
    level: 0,
    path: null,
    rank: null,
    values: Object.entries(values).map(([metric, [value, previous]]) => ({
      metric,
      previous,
      value,
    })),
  };
}

const CHILD_ONE = createGroup("/0:a/1:one", { events: [4, 2], spans: [3, 3] });

const CHILD_TWO = createGroup("/0:a/1:two", { events: [2, 2], spans: [1, 1] });

const PARENT = createGroup(
  "/0:a",
  {
    "covered-percent": [50, 25],
    events: [6, 4],
    "unique-names": [5, null],
  },
  [CHILD_ONE, CHILD_TWO],
);

const OTHER = createGroup("/0:b", {
  events: [null, null],
  "unique-names": [8, 8],
});

describe(useChartColors, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartColors());

    expect(result.current).toStrictEqual({
      colorMetricGroups: expect.any(Function) as unknown,
      findPreviousPaint: expect.any(Function) as unknown,
      findSeriesPaint: expect.any(Function) as unknown,
      isMonochrome: expect.any(Function) as unknown,
    });
  });

  describe(findSeriesPaint, () => {
    it("paints a piece in its color with no border, or the default fill", () => {
      expect(findSeriesPaint("red", false)).toStrictEqual({ fill: "red" });
      expect(findSeriesPaint(undefined, false).fill).toBe("var(--primary)");
    });

    it("paints a piece black with a white border when colors are off", () => {
      expect(findSeriesPaint("red", true)).toStrictEqual({
        fill: "#000000",
        stroke: "#ffffff",
      });
    });
  });

  describe(findPreviousPaint, () => {
    it("paints the previous period muted, or black with a white border when colors are off", () => {
      expect(findPreviousPaint(false).fill).toBe("var(--muted-foreground)");
      expect(findPreviousPaint(true)).toStrictEqual({
        fill: "#000000",
        fillOpacity: 0.4,
        stroke: "#ffffff",
      });
    });
  });

  describe(isMonochrome, () => {
    it("is true when no bar nor piece has a color", () => {
      expect(
        isMonochrome([
          createChartBar({
            color: undefined,
            segments: [createChartSegment({ color: undefined })],
          }),
        ]),
      ).toBe(true);
    });

    it("is false when a bar or a piece has one", () => {
      expect(isMonochrome([createChartBar()])).toBe(false);
      expect(
        isMonochrome([
          createChartBar({
            color: undefined,
            segments: [createChartSegment()],
          }),
        ]),
      ).toBe(false);
    });
  });

  describe(colorMetricGroups, () => {
    it("is nothing when colors are off", () => {
      expect(colorMetricGroups([PARENT], undefined)).toBeUndefined();
    });

    it("gives a tag its own color and a subgroup a shade near its parent's", () => {
      const colors = colorMetricGroups(
        [PARENT, OTHER],
        new Map([["a", "oklch(0.7 0.15 30)"]]),
      );

      expect(colors?.get(PARENT.id)).toBe("oklch(0.7 0.15 30)");
      expect(colors?.get(CHILD_ONE.id)).toMatch(/^oklch/);
      expect(colors?.get(CHILD_ONE.id)).not.toBe(colors?.get(CHILD_TWO.id));
      expect(colors?.has(OTHER.id)).toBe(false);
    });

    it("leaves a group with no key uncolored", () => {
      const colors = colorMetricGroups(
        [{ ...OTHER, key: null }],
        new Map([["b", "red"]]),
      );

      expect(colors?.size).toBe(0);
    });
  });
});
