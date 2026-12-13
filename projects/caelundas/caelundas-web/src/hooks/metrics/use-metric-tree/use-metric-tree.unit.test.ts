import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricTree } from "./use-metric-tree";

import type { MetricGroup } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

const { describeMetricGroups, flattenMetricGroups, sortMetricGroups } =
  renderHook(() => useMetricTree()).result.current;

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
    isPreview: false,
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

describe(useMetricTree, () => {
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
    it("flattens the open groups to their subgroups", () => {
      const groups = [
        {
          children: [{ id: "b", label: "B", level: 1, values: [] }],
          id: "a",
          label: "A",
          level: 0,
          values: [],
        },
      ] as unknown as MetricGroup[];

      expect(
        flattenMetricGroups(groups, new Set(["a"])).map(
          (node) => node.group.id,
        ),
      ).toStrictEqual(["b"]);
      expect(
        flattenMetricGroups(groups, new Set()).map((node) => node.group.id),
      ).toStrictEqual(["a"]);
    });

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

  describe(sortMetricGroups, () => {
    const ids = (groups: readonly MetricGroup[]): string[] =>
      groups.map((entry) => entry.id);

    it("leaves the tree as it is without sorts", () => {
      expect(sortMetricGroups(TREE, undefined)).toBe(TREE);
      expect(sortMetricGroups(TREE, [])).toBe(TREE);
    });

    it("orders by tag order, a group with no key last", () => {
      const sorted = sortMetricGroups(TREE, [
        { sortDirection: "ASC", sortKey: "ORDER" },
      ]);

      expect(ids(sorted)).toStrictEqual(["/0:a", "/0:b", "/0:none"]);
      expect(ids(sorted[0]?.children ?? [])).toStrictEqual([
        "/0:a/1:x",
        "/0:a/1:y",
      ]);
    });

    it("orders by name, reversed when descending", () => {
      expect(
        ids(
          sortMetricGroups(TREE, [{ sortDirection: "DESC", sortKey: "NAME" }]),
        ),
      ).toStrictEqual(["/0:none", "/0:b", "/0:a"]);
    });

    it("orders every level by a metric's value", () => {
      const sorted = sortMetricGroups(TREE, [
        {
          metric: "progressive-events",
          sortDirection: "DESC",
          sortKey: "METRIC",
        },
      ]);

      expect(ids(sorted)).toStrictEqual(["/0:a", "/0:b", "/0:none"]);
      expect(ids(sorted[0]?.children ?? [])).toStrictEqual([
        "/0:a/1:x",
        "/0:a/1:y",
      ]);
      expect(ids(sorted[1]?.children ?? [])).toStrictEqual([
        "/0:b/1:y",
        "/0:b/1:x",
      ]);
    });

    it("reads a count as the events, and the first as the first start", () => {
      expect(
        ids(
          sortMetricGroups(TREE, [{ sortDirection: "ASC", sortKey: "COUNT" }]),
        ),
      ).toStrictEqual(["/0:none", "/0:b", "/0:a"]);
      // No group has a first start, so none is before another.
      expect(
        ids(
          sortMetricGroups(TREE, [{ sortDirection: "ASC", sortKey: "START" }]),
        ),
      ).toStrictEqual(["/0:b", "/0:a", "/0:none"]);
    });

    it("falls through to the next sort on a tie", () => {
      const sorted = sortMetricGroups(
        [group("/0:a", "A", 2), group("/0:c", "C", 2), group("/0:b", "B", 5)],
        [
          { metric: "events", sortDirection: "ASC", sortKey: "METRIC" },
          { sortDirection: "DESC", sortKey: "NAME" },
        ],
      );

      expect(ids(sorted)).toStrictEqual(["/0:c", "/0:a", "/0:b"]);
    });

    it("treats a metric name that is no slug as the tag order", () => {
      expect(
        ids(
          sortMetricGroups(TREE, [
            { metric: "STALE", sortDirection: "ASC", sortKey: "METRIC" },
          ]),
        ),
      ).toStrictEqual(["/0:a", "/0:b", "/0:none"]);
    });

    it("treats a missing value as zero", () => {
      expect(
        ids(
          sortMetricGroups(TREE, [
            { metric: "unique-tags", sortDirection: "ASC", sortKey: "METRIC" },
          ]),
        ),
      ).toStrictEqual(["/0:b", "/0:a", "/0:none"]);
    });

    it("does not change the tree it was given", () => {
      sortMetricGroups(TREE, [{ sortDirection: "DESC", sortKey: "NAME" }]);

      expect(ids(TREE)).toStrictEqual(["/0:b", "/0:a", "/0:none"]);
    });
  });

  it("keeps its sort function through a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricTree());
    const first = result.current.sortMetricGroups;

    rerender();

    expect(result.current.sortMetricGroups).toBe(first);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useMetricTree());

    expect(result.current).toStrictEqual({
      describeMetricGroups: expect.any(Function),
      flattenMetricGroups: expect.any(Function),
      getSortMetric: expect.any(Function),
      sortMetricGroups: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricTree());
    const first = result.current;

    rerender();

    expect(result.current.describeMetricGroups).toBe(
      first.describeMetricGroups,
    );
    expect(result.current.flattenMetricGroups).toBe(first.flattenMetricGroups);
    expect(result.current.getSortMetric).toBe(first.getSortMetric);
    expect(result.current.sortMetricGroups).toBe(first.sortMetricGroups);
  });
});
