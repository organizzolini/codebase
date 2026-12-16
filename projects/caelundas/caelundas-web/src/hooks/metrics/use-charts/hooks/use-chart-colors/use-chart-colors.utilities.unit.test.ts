import { describe, expect, it } from "vitest";

import { queueColored, seedPending } from "./use-chart-colors.utilities";

import type { PendingGroup } from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

function group(id: string, change: Partial<MetricGroup> = {}): MetricGroup {
  return {
    id,
    isPreview: false,
    key: id,
    label: id,
    level: 0,
    path: null,
    rank: null,
    values: [],
    ...change,
  };
}

function queued(parent: MetricGroup): PendingGroup[] {
  const pending: PendingGroup[] = [];

  queueColored(pending, parent, { depth: 1, parent: undefined });

  return pending.toReversed();
}

describe("chart color utilities", () => {
  it("places the subgroups, then the previews, each among its own siblings", () => {
    const child = group("child");
    const preview = group("preview");

    expect(
      queued(group("parent", { children: [child], previews: [preview] })),
    ).toStrictEqual([
      { count: 1, depth: 2, group: child, index: 0, parent: undefined },
      { count: 1, depth: 2, group: preview, index: 0, parent: undefined },
    ]);
  });

  it("leaves out a preview whose id a subgroup has", () => {
    const child = group("same");
    const other = group("other");

    expect(
      queued(
        group("parent", {
          children: [child],
          previews: [group("same"), other],
        }),
      ).map((entry) => entry.group.id),
    ).toStrictEqual(["same", "other"]);
  });

  it("queues none for a group with neither", () => {
    expect(queued(group("leaf"))).toStrictEqual([]);
  });

  it("stacks the groups so the first pops first", () => {
    const first = group("first");
    const pending = seedPending([first, group("second")]);

    expect(pending.pop()).toStrictEqual({
      count: 2,
      depth: 1,
      group: first,
      index: 0,
      parent: undefined,
    });
  });
});
