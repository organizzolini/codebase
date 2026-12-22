import { describe, expect, it } from "vitest";

import {
  toMetricGroups,
  toMetricSort,
} from "./use-layout-metric-groups.utilities";

import type { LoadedGroup } from "../../../../../calendar-frame/events-api.types";

function group(id: string, change: Partial<LoadedGroup> = {}): LoadedGroup {
  return {
    children: null,
    count: 1,
    events: null,
    hasChildren: false,
    id,
    key: "key",
    label: id,
    level: 0,
    ...change,
  };
}

const VIEW = { expanded: new Set<string>(), failed: new Set<string>() };

describe("use-layout-metric-groups utilities", () => {
  describe(toMetricGroups, () => {
    it("gives the groups in order, each level beneath its parent", () => {
      const loaded = [
        group("a", {
          children: [group("a/x", { level: 1 }), group("a/y", { level: 1 })],
          hasChildren: true,
        }),
        group("b"),
      ];
      const tree = toMetricGroups(loaded, VIEW);

      expect(tree.map((node) => node.id)).toStrictEqual(["a", "b"]);
      expect(tree[0]?.children?.map((node) => node.id)).toStrictEqual([
        "a/x",
        "a/y",
      ]);
    });

    it("leaves the children out of a group whose level is not loaded, and keeps that it has some", () => {
      const [node] = toMetricGroups([group("a", { hasChildren: true })], VIEW);

      expect(node?.children).toBeUndefined();
      expect(node?.hasChildren).toBe(true);
    });

    it("gives a group with no values none to read, not a zero", () => {
      const [node] = toMetricGroups([group("a")], VIEW);

      expect(node?.values).toStrictEqual([]);
    });

    it("says an open group waits for three subgroups while its level is unread", () => {
      const [node] = toMetricGroups([group("a", { hasChildren: true })], {
        expanded: new Set(["a"]),
        failed: new Set(),
      });

      expect(node?.pending).toStrictEqual({ count: 3, kind: "groups" });
      expect(node?.children).toBeUndefined();
    });

    it("says nothing waits for a closed, loaded or failed group", () => {
      const loaded = group("b", {
        children: [group("b/x", { level: 1 })],
        hasChildren: true,
      });
      const tree = toMetricGroups(
        [
          group("a", { hasChildren: true }),
          loaded,
          group("c", { hasChildren: true }),
        ],
        { expanded: new Set(["b", "c"]), failed: new Set(["c"]) },
      );

      expect(tree.map((node) => node.pending)).toStrictEqual([
        undefined,
        undefined,
        undefined,
      ]);
    });

    it("says nothing waits for an open group that has no subgroups to open into", () => {
      const [node] = toMetricGroups([group("a")], {
        expanded: new Set(["a"]),
        failed: new Set(),
      });

      expect(node?.pending).toBeUndefined();
    });

    it("keeps a group's values and the previews of its child tags", () => {
      const preview = {
        id: "a/p",
        isPreview: true,
        key: "p",
        label: "P",
        level: 1,
        path: null,
        rank: null,
        values: [{ metric: "events", previous: null, value: 1 }],
      };
      const values = [{ metric: "events", previous: 2, value: 3 }];
      const [node] = toMetricGroups(
        [group("a", { previews: [preview], values })],
        VIEW,
      );

      expect(node?.values).toStrictEqual(values);
      expect(node?.previews).toStrictEqual([preview]);
    });
  });

  describe(toMetricSort, () => {
    it("keeps the leading metric sorts, the API's order holding from the first other", () => {
      const metric = {
        metric: "events",
        sortDirection: "DESC",
        sortKey: "METRIC",
      } as const;

      expect(toMetricSort([metric, { sortKey: "NAME" }, metric])).toStrictEqual(
        [metric],
      );
      expect(toMetricSort([{ sortKey: "NAME" }, metric])).toStrictEqual([]);
    });

    it("keeps none for no sort", () => {
      expect(toMetricSort(undefined)).toStrictEqual([]);
    });
  });
});
