import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutGroupExpansion } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion";
import { useMetricTree } from "../../../use-metric-tree/use-metric-tree";

import { useMetricExpansion } from "./use-metric-expansion";

import type { MetricsData } from "../../../../../../../query-bar/components/query-data/components/data-api/events-api.types";

const DATA: MetricsData = {
  groups: [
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
  ],
  timezone: "UTC",
  total: [],
};

describe(useMetricExpansion, () => {
  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useMetricExpansion(DATA, {
        describeMetricGroups: useMetricTree().describeMetricGroups,
        groupExpansion: useLayoutGroupExpansion(),
        rootsUntilTouched: true,
      }),
    );
    const first = result.current;

    rerender();

    expect(result.current.open).toBe(first.open);
    expect(result.current.toggle).toBe(first.toggle);
  });

  it("shows nothing open until a group is opened or closed, when asked", () => {
    const { result } = renderHook(() =>
      useMetricExpansion(DATA, {
        describeMetricGroups: useMetricTree().describeMetricGroups,
        groupExpansion: useLayoutGroupExpansion(),
        rootsUntilTouched: true,
      }),
    );

    expect(result.current.expanded.size).toBe(0);

    act(() => {
      result.current.toggle("/0:alpha", "red");
    });

    expect([...result.current.expanded]).toStrictEqual(["/0:alpha"]);
  });

  it("opens a group and the one above it", () => {
    const { result } = renderHook(() =>
      useMetricExpansion(DATA, {
        describeMetricGroups: useMetricTree().describeMetricGroups,
        groupExpansion: useLayoutGroupExpansion(),
        rootsUntilTouched: true,
      }),
    );

    act(() => {
      result.current.open("/0:alpha", "/0:alpha/1:one");
    });

    expect([...result.current.expanded]).toStrictEqual([
      "/0:alpha",
      "/0:alpha/1:one",
    ]);
  });

  it("opens nothing for a group the tree does not hold", () => {
    const { result } = renderHook(() =>
      useMetricExpansion(DATA, {
        describeMetricGroups: useMetricTree().describeMetricGroups,
        groupExpansion: useLayoutGroupExpansion(),
        rootsUntilTouched: true,
      }),
    );

    act(() => {
      result.current.open("/0:alpha", "/0:gone");
    });

    expect(result.current.expanded.size).toBe(0);
  });

  it("opens nothing before the tree arrives", () => {
    const { result } = renderHook(() =>
      useMetricExpansion(undefined, {
        describeMetricGroups: useMetricTree().describeMetricGroups,
        groupExpansion: useLayoutGroupExpansion(),
        rootsUntilTouched: false,
      }),
    );

    act(() => {
      result.current.open("/0:alpha", "/0:alpha/1:one");
    });

    expect(result.current.expanded.size).toBe(0);
  });
});
