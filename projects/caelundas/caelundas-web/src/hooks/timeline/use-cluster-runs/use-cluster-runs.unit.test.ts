import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useClusterRuns } from "./use-cluster-runs";

import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

const { collectRun, previewEvents, toCluster } = renderHook(() =>
  useClusterRuns(),
).result.current;

function marker(id: string, name: string): GanttEvent<TimelineBar> {
  return {
    data: { names: [name], records: [] },
    end: new Date(1),
    id,
    resourceId: "row",
    start: new Date(0),
    title: id,
  };
}

describe(useClusterRuns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterRuns());

    expect(result.current).toStrictEqual({
      collectRun: expect.any(Function) as unknown,
      previewEvents: expect.any(Function) as unknown,
      toCluster: expect.any(Function) as unknown,
    });
  });

  it("gathers every name a run holds, in order", () => {
    expect(
      collectRun([marker("a", "Mars"), marker("b", "Venus")]).names,
    ).toStrictEqual(["Mars", "Venus"]);
  });

  it("previews the names with how many more follow", () => {
    const names = Array.from(
      { length: 40 },
      (_, index) => `Event ${String(index)}`,
    );

    expect(previewEvents(["Mars", "Venus"])).toBe("Mars, Venus");
    expect(previewEvents(names)).toMatch(/, \+\d+$/);
  });

  it("keeps a lone marker as it is, and counts a run as one bar", () => {
    const first = marker("a", "Mars");
    const data = { names: ["Mars", "Venus"], records: [] };

    expect(toCluster(first, [first], { data, end: 5, title: "t" })).toBe(first);
    expect(
      toCluster(first, [first, marker("b", "Venus")], {
        data,
        end: 5,
        title: "t",
      }).id,
    ).toBe("a+2");
  });
});
