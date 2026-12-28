import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickedCount } from "./use-picked-count";

const { countPicked } = renderHook(() => usePickedCount()).result.current;

describe(countPicked, () => {
  it("counts nothing in an empty query", () => {
    expect(countPicked({ display: [], layout: "table" })).toStrictEqual({
      filter: 0,
      group: 0,
      sort: 0,
    });
  });

  it("counts an or as one filter, and each group and sort level", () => {
    const rule = { field: "color", operator: "IS", values: ["red"] } as const;

    expect(
      countPicked({
        display: [],
        filtering: {
          rules: [rule, { ...rule, either: "a" }, { ...rule, either: "a" }],
        },
        grouping: { levels: ["color", "shape"] },
        layout: "table",
        sorting: { levels: [{ field: "color", order: "ASCENDING" }] },
      }),
    ).toStrictEqual({ filter: 2, group: 2, sort: 1 });
  });
});
