import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupIds } from "./use-group-ids";

import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

const { listFirstPath, listGroupIds, listGroupLevels, toResetKey } = renderHook(
  () => useGroupIds(),
).result.current;

function node(
  id: string,
  level: number,
  children: EventGroupNode[] = [],
): EventGroupNode {
  return {
    children,
    events: [],
    id,
    key: id,
    level,
    path: [id],
  } as unknown as EventGroupNode;
}

const TREE = [node("a", 0, [node("b", 1)]), node("c", 0)];

describe(useGroupIds, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupIds());

    expect(result.current).toStrictEqual({
      listFirstPath: expect.any(Function) as unknown,
      listGroupIds: expect.any(Function) as unknown,
      listGroupLevels: expect.any(Function) as unknown,
      toResetKey: expect.any(Function) as unknown,
    });
  });

  it("follows the first child down to the first path", () => {
    expect(listFirstPath(TREE)).toStrictEqual(["a", "b"]);
    expect(listFirstPath([])).toStrictEqual([]);
  });

  it("lists every group's id and level", () => {
    expect(listGroupIds(TREE)).toHaveLength(3);
    expect(listGroupLevels(TREE)).toHaveLength(3);
  });

  it("changes the reset key when the listing changes", () => {
    const data = {
      anchor: new Date(0),
      dayCount: 30,
      grouping: [],
      idsKey: "",
      listed: [],
      sort: [],
      timeZone: "UTC",
    };

    expect(toResetKey(data)).not.toBe(toResetKey({ ...data, dayCount: 7 }));
  });
});
