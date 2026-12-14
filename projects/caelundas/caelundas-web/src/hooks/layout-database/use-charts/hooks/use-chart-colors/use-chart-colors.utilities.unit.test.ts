import { describe, expect, it } from "vitest";

import { listColored } from "./use-chart-colors.utilities";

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

describe(listColored, () => {
  it("places the subgroups, then the previews, each among its own siblings", () => {
    const child = group("child");
    const preview = group("preview");

    expect(
      listColored(group("parent", { children: [child], previews: [preview] })),
    ).toStrictEqual([
      { count: 1, group: child, index: 0 },
      { count: 1, group: preview, index: 0 },
    ]);
  });

  it("leaves out a preview whose id a subgroup has", () => {
    const child = group("same");
    const other = group("other");

    expect(
      listColored(
        group("parent", {
          children: [child],
          previews: [group("same"), other],
        }),
      ),
    ).toStrictEqual([
      { count: 1, group: child, index: 0 },
      { count: 1, group: other, index: 0 },
    ]);
  });

  it("lists none for a group with neither", () => {
    expect(listColored(group("leaf"))).toStrictEqual([]);
  });
});
