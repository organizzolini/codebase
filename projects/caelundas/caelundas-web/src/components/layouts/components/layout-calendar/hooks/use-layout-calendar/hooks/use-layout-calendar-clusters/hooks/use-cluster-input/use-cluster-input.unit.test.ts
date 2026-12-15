import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { useWeekEdges } from "../../../use-week-edges/use-week-edges";

import { useClusterInput } from "./use-cluster-input";

const BOTH = createRecord("both", "2026-03-04T10:00:00Z", undefined, [
  "Aspect",
  "Sign",
]);
const { addEdgeBlocks } = renderHook(() => useWeekEdges()).result.current;
const GROUPING = [{ field: "tag:*", tags: ["a"] }];
const EVENTS = [BOTH];
const OPTIONS = {
  addEdgeBlocks,
  enabled: true,
  events: EVENTS,
  fields: [],
  firstDay: "2026-03-01",
  grouping: GROUPING,
  lastDay: "2026-03-31",
  timeZone: "UTC",
};

describe(useClusterInput, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterInput(OPTIONS));

    expect(result.current).toStrictEqual({
      all: [BOTH],
      edges: { blocks: [], origins: expect.any(Map) },
      groupsOf: expect.any(Function),
    });
  });

  it("keeps its members the same across renders", () => {
    const { rerender, result } = renderHook(() => useClusterInput(OPTIONS));
    const first = result.current;

    rerender();

    expect(result.current.all).toBe(first.all);
    expect(result.current.edges).toBe(first.edges);
    expect(result.current.groupsOf).toBe(first.groupsOf);
  });

  it("names every group of the first level an event falls in", () => {
    const { result } = renderHook(() => useClusterInput(OPTIONS));

    expect(
      result.current.groupsOf(BOTH).map((group) => group.label),
    ).toStrictEqual(["Aspect", "Sign"]);
  });

  it("names a group by its key, and by its label when it has one", () => {
    const keyed = {
      ...BOTH,
      groups: [[{ key: "2026-03", label: null, path: null, rank: null }]],
    };
    const { result } = renderHook(() =>
      useClusterInput({
        ...OPTIONS,
        events: [keyed],
        grouping: [{ field: "month" }],
      }),
    );

    expect(result.current.groupsOf(keyed)).toStrictEqual([
      { id: "/0:2026-03", key: "2026-03", label: "March 2026" },
    ]);
  });

  it("puts an event with no key at the first level in the group the table names it, not Other", () => {
    const keyless = { ...BOTH, groups: [[]] };
    const { result } = renderHook(() =>
      useClusterInput({ ...OPTIONS, events: [keyless] }),
    );

    expect(result.current.groupsOf(keyless)).toStrictEqual([
      { id: "/0:", key: null, label: "No Tags" },
    ]);
  });

  it("adds and groups nothing when the layout does not merge", () => {
    const { result } = renderHook(() =>
      useClusterInput({ ...OPTIONS, enabled: false }),
    );

    expect(result.current.edges.blocks).toStrictEqual([]);
    expect(result.current.groupsOf(BOTH)).toStrictEqual([]);
  });
});
