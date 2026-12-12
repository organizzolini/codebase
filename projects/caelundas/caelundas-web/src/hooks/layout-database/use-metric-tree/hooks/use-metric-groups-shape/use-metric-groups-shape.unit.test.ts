import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricGroupsShape } from "./use-metric-groups-shape";

import type { MetricGroup } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.types";

const GROUPS = [
  {
    children: [{ id: "b", label: "B", level: 1, values: [] }],
    id: "a",
    label: "A",
    level: 0,
    values: [],
  },
] as unknown as MetricGroup[];

describe(useMetricGroupsShape, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricGroupsShape());

    expect(result.current).toStrictEqual({
      flattenMetricGroups: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricGroupsShape());
    const first = result.current;

    rerender();

    expect(result.current.flattenMetricGroups).toBe(first.flattenMetricGroups);
  });

  it("flattens the open groups to their subgroups", () => {
    const { flattenMetricGroups } = renderHook(() => useMetricGroupsShape())
      .result.current;

    expect(
      flattenMetricGroups(GROUPS, new Set(["a"])).map((node) => node.group.id),
    ).toStrictEqual(["b"]);
    expect(
      flattenMetricGroups(GROUPS, new Set()).map((node) => node.group.id),
    ).toStrictEqual(["a"]);
  });
});
