import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChartColors } from "./use-chart-colors";

import type { MetricGroup } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

describe(useChartColors, () => {
  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useChartColors());
    const first = result.current;

    rerender();

    expect(result.current).toStrictEqual(first);
    expect(result.current.colorMetricGroups).toBe(first.colorMetricGroups);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useChartColors());

    expect(result.current).toStrictEqual({
      colorMetricGroups: expect.any(Function),
    });
  });

  describe("shading", () => {
    const group = (
      id: string,
      change: Partial<MetricGroup> = {},
    ): MetricGroup => ({
      id,
      isPreview: false,
      key: id,
      label: id,
      level: 1,
      path: null,
      rank: null,
      values: [],
      ...change,
    });
    const tagColors = new Map([["root", "oklch(0.700 0.150 200.0)"]]);
    const root = (change: Partial<MetricGroup>): MetricGroup =>
      group("root", { level: 0, ...change });

    it("shades a preview as the subgroup of its id, with or without the subgroup loaded", () => {
      const { result } = renderHook(() => useChartColors());
      const shades = ["a", "b", "c"].map((id) => group(id));
      const previewsOnly = result.current.colorMetricGroups(
        [root({ previews: shades })],
        tagColors,
      );
      const childrenOnly = result.current.colorMetricGroups(
        [root({ children: shades })],
        tagColors,
      );
      const both = result.current.colorMetricGroups(
        [root({ children: shades, previews: shades.map((s) => ({ ...s })) })],
        tagColors,
      );

      expect(both?.get("b")).toBe(childrenOnly?.get("b"));
      expect(previewsOnly?.get("b")).toBe(childrenOnly?.get("b"));
    });

    it("gives a tag preview the tag's own color", () => {
      const { result } = renderHook(() => useChartColors());
      const colors = result.current.colorMetricGroups(
        [root({ previews: [group("tag-a", { key: "root" })] })],
        tagColors,
      );

      expect(colors?.get("tag-a")).toBe(tagColors.get("root"));
    });
  });
});
