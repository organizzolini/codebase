import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowLayout } from "./use-row-layout";

import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

const { placeGroupRows, toGanttEvent, toLeafBars, toPending } = renderHook(() =>
  useRowLayout(),
).result.current;

const RECORD = {
  color: null,
  durationMinutes: 0,
  end: new Date(1),
  groups: [],
  id: "e1",
  name: "Mars",
  note: "",
  start: new Date(0),
  tags: [],
  timezone: "UTC",
};

function node(id: string): EventGroupNode {
  return {
    children: [],
    events: [RECORD],
    id,
    key: id,
    level: 0,
    path: [id],
  } as unknown as EventGroupNode;
}

describe(useRowLayout, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowLayout());

    expect(result.current).toStrictEqual({
      placeGroupRows: expect.any(Function) as unknown,
      toGanttEvent: expect.any(Function) as unknown,
      toLeafBars: expect.any(Function) as unknown,
      toPending: expect.any(Function) as unknown,
    });
  });

  it("stacks the groups last first, so they pop in order", () => {
    const parent = { children: [], id: "" };

    expect(
      toPending([node("a"), node("b")], parent).map((group) => group.node.id),
    ).toStrictEqual(["b", "a"]);
  });

  it("draws an event in its row, read only", () => {
    const bar = toGanttEvent(RECORD, "row");

    expect(bar.id).toBe("row|e1");
    expect(bar.readOnly).toBe(true);
  });

  it("gives a leaf group's events a row of their own", () => {
    const row = { children: [], id: "g" };

    expect(toLeafBars(row, [RECORD])).toHaveLength(1);
    expect(row.children).toHaveLength(1);
  });

  it("finds or adds a group's rows under its parent", () => {
    const parent = { children: [], id: "" };
    const layout = {
      children: new Map(),
      colors: undefined,
      counts: new Map(),
      groups: new Map(),
      members: new Map(),
    };
    const row = placeGroupRows({ node: node("a"), parent }, layout);

    expect(parent.children).toHaveLength(1);
    expect(layout.counts.get(row.id)).toBe(1);
  });
});
