import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../testing/calendar/calendar-records";
import { useGroupBlock } from "../../../use-group-block/use-group-block";
import { CLUSTER_ID_PREFIX } from "../../calendar-clusters.constants";

import { useOpenBlocks } from "./use-open-blocks";

const MEMBERS = [
  createRecord("a", "2026-03-04T10:00:00Z", "2026-03-04T10:05:00Z"),
  createRecord("b", "2026-03-04T10:01:00Z", "2026-03-04T10:06:00Z"),
];
const CLUSTER = {
  ...createRecord(
    `${CLUSTER_ID_PREFIX}a`,
    "2026-03-04T10:00:00Z",
    "2026-03-04T10:06:00Z",
  ),
};
const { placeSpans } = renderHook(() => useGroupBlock()).result.current;
const PROPERTIES = {
  events: [CLUSTER],
  levels: 0,
  members: new Map([[CLUSTER.id, MEMBERS]]),
  placeSpans,
};

describe(useOpenBlocks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenBlocks(PROPERTIES));

    expect(result.current).toStrictEqual({
      expanded: new Set(),
      handleEventClick: expect.any(Function),
      shown: [CLUSTER],
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useOpenBlocks(PROPERTIES));
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });

  it("opens a pressed cluster and grows its block, and closes it when pressed again", () => {
    const { result } = renderHook(() => useOpenBlocks(PROPERTIES));
    const press = (): void => {
      result.current.handleEventClick({ eventId: CLUSTER.id } as never);
    };

    act(press);

    expect(result.current.expanded.has(CLUSTER.id)).toBe(true);
    expect(result.current.shown[0]?.end.getTime() ?? 0).toBeGreaterThan(
      CLUSTER.end.getTime(),
    );

    act(press);

    expect(result.current.expanded.size).toBe(0);
  });

  it("ignores a press on an event that is no cluster", () => {
    const { result } = renderHook(() => useOpenBlocks(PROPERTIES));

    act(() => {
      result.current.handleEventClick({ eventId: "plain" } as never);
    });

    expect(result.current.expanded.size).toBe(0);
  });
});
