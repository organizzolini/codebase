import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickedCount } from "./use-picked-count";

const { countPicked } = renderHook(() => usePickedCount()).result.current;

describe(countPicked, () => {
  it("counts nothing in an empty query", () => {
    expect(countPicked({ display: [], layout: "table" })).toStrictEqual({
      filter: 0,
      group: 0,
      select: 0,
      sort: 0,
    });
  });

  it("counts an or as one filter, and each facet of the rest", () => {
    const rule = { field: "color", operator: "IS", values: ["red"] } as const;

    expect(
      countPicked({
        display: [],
        filtering: {
          rules: [rule, { ...rule, either: "a" }, { ...rule, either: "a" }],
        },
        grouping: { facets: ["color", "shape"] },
        layout: "table",
        selecting: { attributes: ["color", "red", "shape"] },
        sorting: { facets: [{ field: "color", order: "ASCENDING" }] },
      }),
    ).toStrictEqual({ filter: 2, group: 2, select: 3, sort: 1 });
  });
});
