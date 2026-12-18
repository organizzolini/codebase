import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutOpen } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";

import { useMetricExpansion } from "./use-metric-expansion";

import type { MetricGroup } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

const TREE: readonly MetricGroup[] = [
  {
    children: [
      {
        id: "/0:alpha/1:one",
        isPreview: false,
        key: "one",
        label: "One",
        level: 1,
        path: null,
        rank: null,
        values: [],
      },
    ],
    id: "/0:alpha",
    isPreview: false,
    key: "alpha",
    label: "Alpha",
    level: 0,
    path: null,
    rank: null,
    values: [],
  },
];

const SHARED: Parameters<typeof useMetricExpansion>[1] = {
  dispatch: () => {},
  state: {
    expanded: new Set<string>(),
    expansion: null,
    groupIds: [],
    groupLevels: [],
    picked: [],
    seen: new Set<string>(),
    touched: false,
  },
};

/**
 * The expansion of a tree as a layout holds it: over the table's own open state.
 */
function useExpansion(
  tree: readonly MetricGroup[],
): ReturnType<typeof useMetricExpansion> {
  return useMetricExpansion(tree, useLayoutOpen());
}

describe(useMetricExpansion, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricExpansion(TREE, SHARED));

    expect(result.current).toStrictEqual({
      expanded: new Set<string>(),
      open: expect.any(Function),
      toggle: expect.any(Function),
    });
  });

  it("shows nothing open until a group is opened or closed", () => {
    const { result } = renderHook(() => useExpansion(TREE));

    expect(result.current.expanded.size).toBe(0);

    act(() => {
      result.current.toggle("/0:alpha", "red");
    });

    expect([...result.current.expanded]).toStrictEqual(["/0:alpha"]);
  });

  it("opens a group and the one above it", () => {
    const { result } = renderHook(() => useExpansion(TREE));

    act(() => {
      result.current.open("/0:alpha", "/0:alpha/1:one");
    });

    expect([...result.current.expanded]).toStrictEqual([
      "/0:alpha",
      "/0:alpha/1:one",
    ]);
  });

  it("opens nothing for a group the tree does not hold", () => {
    const { result } = renderHook(() => useExpansion(TREE));

    act(() => {
      result.current.open("/0:alpha", "/0:gone");
    });

    expect(result.current.expanded.size).toBe(0);
  });

  it("opens nothing before any group is loaded", () => {
    const { result } = renderHook(() => useExpansion([]));

    act(() => {
      result.current.open("/0:alpha", "/0:alpha/1:one");
    });

    expect(result.current.expanded.size).toBe(0);
  });
});
