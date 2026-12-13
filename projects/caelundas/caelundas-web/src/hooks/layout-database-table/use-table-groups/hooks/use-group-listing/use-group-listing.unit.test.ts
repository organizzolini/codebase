import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupListing } from "./use-group-listing";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

function group(
  id: string,
  level: number,
  children: EventGroupNode[] = [],
): EventGroupNode {
  return {
    children,
    count: 0,
    events: [],
    id,
    key: id,
    label: id,
    level,
    path: [id],
  };
}

const TREE = [group("b", 0, [group("b1", 1)]), group("a", 0)];

describe(useGroupListing, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupListing());

    expect(result.current).toStrictEqual({
      listFirstPath: expect.any(Function),
      listGroupEntries: expect.any(Function),
      listGroupIds: expect.any(Function),
      listGroupLevels: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupListing());
    const first = result.current;

    rerender();

    expect(result.current.listGroupIds).toBe(first.listGroupIds);
    expect(result.current.listGroupEntries).toBe(first.listGroupEntries);
  });

  it("lists the first path, and each group's id and level sorted by id", () => {
    const { result } = renderHook(() => useGroupListing());

    expect(result.current.listFirstPath(TREE)).toStrictEqual(["b", "b1"]);
    expect(result.current.listGroupIds(TREE)).toStrictEqual(["a", "b", "b1"]);
    expect(result.current.listGroupLevels(TREE)).toStrictEqual([0, 0, 1]);
  });

  it("keeps an entry for each of two groups that share an id", () => {
    const { result } = renderHook(() => useGroupListing());
    const shared = [group("a", 0, [group("a", 1)]), group("a", 2)];

    expect(result.current.listGroupEntries(shared)).toHaveLength(3);
    expect(result.current.listGroupIds(shared)).toStrictEqual(["a", "a", "a"]);
    expect(result.current.listGroupLevels(shared)).toStrictEqual([2, 0, 1]);
  });
});
