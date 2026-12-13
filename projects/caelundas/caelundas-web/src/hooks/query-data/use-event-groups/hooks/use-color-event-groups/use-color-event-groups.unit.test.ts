import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../testing/calendar/calendar-records";

import { useColorEventGroups } from "./use-color-event-groups";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

function node(id: string, children: EventGroupNode[] = []): EventGroupNode {
  return {
    children,
    count: 1,
    events: [{ ...createRecord(id, "2026-03-03T10:00:00Z"), color: "red" }],
    id,
    key: id,
    label: id,
    level: 0,
    path: [id],
  };
}

describe(useColorEventGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useColorEventGroups());

    expect(result.current).toStrictEqual({
      colorEventGroups: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useColorEventGroups());
    const first = result.current;

    rerender();

    expect(result.current.colorEventGroups).toBe(first.colorEventGroups);
  });

  it("colors every level, by the scheme's color for the key, else by the events'", () => {
    const { result } = renderHook(() => useColorEventGroups());
    const [parent] = result.current.colorEventGroups(
      [node("a", [node("b"), node("c")])],
      new Map([["c", "green"]]),
    );

    expect(parent?.color).toBe("red");
    expect(parent?.children.map((child) => child.color)).toStrictEqual([
      "red",
      "green",
    ]);
  });

  it("returns new nodes in the same order, leaving the ones it was given as they were", () => {
    const { result } = renderHook(() => useColorEventGroups());
    const given = [node("a", [node("b")]), node("c")];
    const colored = result.current.colorEventGroups(given, undefined);

    expect(colored.map((group) => group.id)).toStrictEqual(["a", "c"]);
    expect(colored[0]).not.toBe(given[0]);
    expect(colored[0]?.children[0]).not.toBe(given[0]?.children[0]);
    expect(given[0]?.color).toBeUndefined();
    expect(given[0]?.children[0]?.color).toBeUndefined();
  });
});
