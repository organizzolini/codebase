import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricTree } from "../../../use-metric-tree/use-metric-tree";

import { useMetricGroupRows } from "./use-metric-group-rows";

import type { MetricGroup } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

function group(id: string, children?: readonly MetricGroup[]): MetricGroup {
  return {
    ...(children === undefined ? {} : { children }),
    id,
    isPreview: false,
    key: id,
    label: id,
    level: id.split("/").length - 2,
    path: null,
    rank: id,
    values: [],
  };
}

const GROUPS: readonly MetricGroup[] = [
  group("/0:a", [group("/0:a/1:x"), group("/0:a/1:y")]),
  group("/0:b"),
];

describe(useMetricGroupRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useMetricGroupRows(
        GROUPS,
        new Set(),
        useMetricTree().flattenMetricGroups,
      ),
    );

    expect(result.current).toStrictEqual({
      rows: expect.any(Array) as unknown[],
    });
  });

  it("shows no groups before any is loaded", () => {
    const { result } = renderHook(() =>
      useMetricGroupRows([], new Set(), useMetricTree().flattenMetricGroups),
    );

    expect(result.current).toStrictEqual({ rows: [] });
  });

  it("shows each group as itself while none is open", () => {
    const { result } = renderHook(() =>
      useMetricGroupRows(
        GROUPS,
        new Set(),
        useMetricTree().flattenMetricGroups,
      ),
    );

    expect(result.current.rows.map((node) => node.group.id)).toStrictEqual([
      "/0:a",
      "/0:b",
    ]);
  });

  it("shows an open group's subgroups in its place", () => {
    const { result } = renderHook(() =>
      useMetricGroupRows(
        GROUPS,
        new Set(["/0:a"]),
        useMetricTree().flattenMetricGroups,
      ),
    );

    expect(result.current.rows.map((node) => node.group.id)).toStrictEqual([
      "/0:a/1:x",
      "/0:a/1:y",
      "/0:b",
    ]);
  });

  it("follows the groups that are open as they change", () => {
    const { rerender, result } = renderHook(
      (expanded: ReadonlySet<string>) =>
        useMetricGroupRows(
          GROUPS,
          expanded,
          useMetricTree().flattenMetricGroups,
        ),
      { initialProps: new Set<string>() },
    );

    rerender(new Set(["/0:a"]));

    expect(result.current.rows).toHaveLength(3);
  });
});
