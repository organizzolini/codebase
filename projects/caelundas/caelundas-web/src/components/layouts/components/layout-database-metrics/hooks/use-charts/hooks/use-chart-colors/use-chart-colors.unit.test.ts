import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useColorDerive } from "../../../../../../hooks/use-color-derive/use-color-derive";

import { useChartColors } from "./use-chart-colors";

import type { MetricGroup } from "../../../../../../../calendar-frame/events-api.types";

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
      key: id,
      label: id,
      level: 1,
      path: null,
      rank: null,
      values: [],
      ...change,
    });
    const attributeColors = new Map([["root", "oklch(0.700 0.150 200.0)"]]);
    const root = (change: Partial<MetricGroup>): MetricGroup =>
      group("root", { level: 0, ...change });

    it("gives an attribute's group the attribute's own color and shades its subgroups", () => {
      const { result } = renderHook(() => useChartColors());
      const colors = result.current.colorMetricGroups(
        [root({ children: [group("a"), group("b")] })],
        attributeColors,
      );

      expect(colors?.get("root")).toBe(attributeColors.get("root"));
      expect(colors?.get("a")).toMatch(/^oklch/);
      expect(colors?.get("a")).not.toBe(colors?.get("b"));
    });

    it("places the subgroups among their siblings", () => {
      const { colorMetricGroups } = renderHook(() => useChartColors()).result
        .current;
      const { deriveChildColor, readOklch } = renderHook(() => useColorDerive())
        .result.current;
      const colors = colorMetricGroups(
        [root({ children: [group("first"), group("second")] })],
        attributeColors,
      );
      const parent = readOklch(attributeColors.get("root") ?? "");

      expect(["first", "second"].map((id) => colors?.get(id))).toStrictEqual(
        [0, 1].map((index) =>
          deriveChildColor(parent, { depth: 2, index, siblingCount: 2 }),
        ),
      );
    });

    it("queues none for a group without subgroups", () => {
      const { result } = renderHook(() => useChartColors());
      const colors = result.current.colorMetricGroups(
        [root({})],
        attributeColors,
      );

      expect([...(colors?.keys() ?? [])]).toStrictEqual(["root"]);
    });

    it("stacks the groups so the first pops first", () => {
      const { result } = renderHook(() => useChartColors());
      const colors = result.current.colorMetricGroups(
        [group("first"), group("second")],
        new Map([
          ["first", "#112233"],
          ["second", "#445566"],
        ]),
      );

      expect([...(colors?.keys() ?? [])]).toStrictEqual(["first", "second"]);
    });
  });
});
