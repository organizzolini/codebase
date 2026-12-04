import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricGroups } from "./use-metric-groups";

import type { MetricGroup } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

const { describeMetricGroups, flattenMetricGroups } = renderHook(() =>
  useMetricGroups(),
).result.current;

function group(
  id: string,
  label: string,
  events: number,
  children?: readonly MetricGroup[],
  rank: null | string = label,
): MetricGroup {
  return {
    ...(children === undefined ? {} : { children }),
    id,
    key: label,
    label,
    level: id.split("/").length - 2,
    path: null,
    rank,
    values: [
      { metric: "events", previous: null, value: events },
      { metric: "progressive-events", previous: null, value: events * 2 },
    ],
  };
}

const TREE: readonly MetricGroup[] = [
  group("/0:b", "B", 3, [group("/0:b/1:x", "X", 1), group("/0:b/1:y", "Y", 2)]),
  group("/0:a", "A", 9, [group("/0:a/1:x", "X", 5), group("/0:a/1:y", "Y", 4)]),
  group("/0:none", "No Body", 1, undefined, null),
];

describe(useMetricGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricGroups());

    expect(result.current).toStrictEqual({
      describeMetricGroups: expect.any(Function) as unknown,
      flattenMetricGroups: expect.any(Function) as unknown,
    });
  });

  describe(describeMetricGroups, () => {
    it("lists every id sorted, its level, and the first path down", () => {
      expect(describeMetricGroups(TREE)).toStrictEqual({
        firstPath: ["/0:b", "/0:b/1:x"],
        groupIds: [
          "/0:a",
          "/0:a/1:x",
          "/0:a/1:y",
          "/0:b",
          "/0:b/1:x",
          "/0:b/1:y",
          "/0:none",
        ],
        groupLevels: [0, 1, 1, 0, 1, 1, 0],
      });
    });

    it("leaves the preview children out, which are no group of the table", () => {
      const preview = (id: string, label: string): MetricGroup => ({
        ...group(id, label, 1),
        isPreview: true,
      });
      const tree = [
        group("/0:a", "A", 3, [group("/0:a/1:x", "X", 1)]),
        group("/0:c", "C", 2, [
          preview("/0:c/1:p", "P"),
          preview("/0:c/1:q", "Q"),
        ]),
      ];

      expect(describeMetricGroups(tree)).toStrictEqual({
        firstPath: ["/0:a", "/0:a/1:x"],
        groupIds: ["/0:a", "/0:a/1:x", "/0:c"],
        groupLevels: [0, 1, 0],
      });
      expect(
        describeMetricGroups([
          group("/0:c", "C", 2, [preview("/0:c/1:p", "P")]),
        ]).firstPath,
      ).toStrictEqual(["/0:c"]);
    });

    it("describes no groups as nothing", () => {
      expect(describeMetricGroups([])).toStrictEqual({
        firstPath: [],
        groupIds: [],
        groupLevels: [],
      });
    });
  });

  describe(flattenMetricGroups, () => {
    it("shows each group as itself while none is open", () => {
      const nodes = flattenMetricGroups(TREE, new Set());

      expect(nodes.map((node) => node.group.id)).toStrictEqual([
        "/0:b",
        "/0:a",
        "/0:none",
      ]);
      expect(nodes.map((node) => node.isExpandable)).toStrictEqual([
        true,
        true,
        false,
      ]);
    });

    it("gives an open group's place to its subgroups, in order", () => {
      const nodes = flattenMetricGroups(TREE, new Set(["/0:a"]));

      expect(nodes.map((node) => node.group.id)).toStrictEqual([
        "/0:b",
        "/0:a/1:x",
        "/0:a/1:y",
        "/0:none",
      ]);
      expect(nodes[1]?.ancestors.map((ancestor) => ancestor.id)).toStrictEqual([
        "/0:a",
      ]);
      expect(nodes[1]?.isExpandable).toBe(false);
    });

    it("goes down every open level", () => {
      const deep = [
        group("/0:a", "A", 3, [
          group("/0:a/1:x", "X", 3, [group("/0:a/1:x/2:q", "Q", 3)]),
        ]),
      ];

      expect(
        flattenMetricGroups(deep, new Set(["/0:a", "/0:a/1:x"])).map(
          (node) => node.group.id,
        ),
      ).toStrictEqual(["/0:a/1:x/2:q"]);
      expect(
        flattenMetricGroups(deep, new Set(["/0:a"])).map(
          (node) => node.group.id,
        ),
      ).toStrictEqual(["/0:a/1:x"]);
    });

    it("keeps an open group with no subgroups as itself", () => {
      expect(
        flattenMetricGroups(TREE, new Set(["/0:none"])).map(
          (node) => node.group.id,
        ),
      ).toStrictEqual(["/0:b", "/0:a", "/0:none"]);
    });

    it("shows nothing for no groups", () => {
      expect(flattenMetricGroups([], new Set())).toStrictEqual([]);
    });
  });
});
