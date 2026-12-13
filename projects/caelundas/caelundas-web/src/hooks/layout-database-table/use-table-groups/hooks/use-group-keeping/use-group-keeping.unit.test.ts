import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupKeeping } from "./use-group-keeping";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

function group(id: string): EventGroupNode {
  return {
    children: [],
    count: 1,
    events: [],
    id,
    key: id,
    label: id,
    level: 0,
    path: [id],
  };
}

describe(useGroupKeeping, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupKeeping());

    expect(result.current).toStrictEqual({
      getLevelIcons: expect.any(Function),
      indexListedCounts: expect.any(Function),
      keepListedGroups: expect.any(Function),
      toResetKey: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupKeeping());
    const first = result.current;

    rerender();

    expect(result.current.keepListedGroups).toBe(first.keepListedGroups);
    expect(result.current.toResetKey).toBe(first.toResetKey);
  });

  it("keeps only the groups listed, with the count listed", () => {
    const { result } = renderHook(() => useGroupKeeping());
    const kept = result.current.keepListedGroups(
      [group("a"), group("b")],
      [{ count: 7, id: "a" }],
    );

    expect(kept.map((node) => [node.id, node.count])).toStrictEqual([["a", 7]]);
  });

  it("indexes the counts of every level", () => {
    const { result } = renderHook(() => useGroupKeeping());

    expect(
      result.current.indexListedCounts([
        { children: [{ count: 2, id: "b" }], count: 1, id: "a" },
      ]),
    ).toStrictEqual(
      new Map([
        ["a", 1],
        ["b", 2],
      ]),
    );
  });

  it("names no icon for a field that is not derived", () => {
    const { result } = renderHook(() => useGroupKeeping());

    expect(result.current.getLevelIcons("")).toStrictEqual([]);
    expect(result.current.getLevelIcons("nowhere")).toStrictEqual([undefined]);
  });
});
