import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupCounts } from "./use-group-counts";

import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

const { getGroupCounts, toListStats } = renderHook(() => useGroupCounts())
  .result.current;

function node(events: number): EventGroupNode {
  return {
    children: [],
    events: Array.from({ length: events }),
    id: "n",
    key: "n",
    level: 0,
    path: ["n"],
  } as unknown as EventGroupNode;
}

describe(useGroupCounts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupCounts());

    expect(result.current).toStrictEqual({
      countGroupValues: expect.any(Function) as unknown,
      getGroupCounts: expect.any(Function) as unknown,
      toListStats: expect.any(Function) as unknown,
    });
  });

  it("counts none for a group with no columns", () => {
    expect(getGroupCounts(node(2), [], "UTC")).toStrictEqual([]);
  });

  it("totals the events of the leaf groups, and the longest", () => {
    expect(toListStats([node(2), node(5)], [], [])).toStrictEqual({
      longest: 5,
      shown: 0,
      total: 7,
    });
  });

  it("counts an ungrouped list's events", () => {
    expect(
      toListStats([], Array.from({ length: 3 }) as never, []),
    ).toStrictEqual({ longest: 3, shown: 0, total: 3 });
  });
});
