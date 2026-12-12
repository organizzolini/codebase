import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useClusterRun } from "./use-cluster-run";

import type { TimelineBar } from "../../../../../../../../../components/events/event-timeline/event-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

const AT = new Date(Date.UTC(2026, 2, 4));

function marker(id: string): GanttEvent<TimelineBar> {
  return {
    data: { names: [id], records: [] },
    end: AT,
    id,
    start: AT,
    title: id,
  };
}

describe(useClusterRun, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterRun());

    expect(result.current).toStrictEqual({
      collectRun: expect.any(Function),
      previewEvents: expect.any(Function),
      toCluster: expect.any(Function),
    });
  });

  it("collects the names of a run in order", () => {
    const { result } = renderHook(() => useClusterRun());

    expect(
      result.current.collectRun([marker("a"), marker("b")]).names,
    ).toStrictEqual(["a", "b"]);
  });

  it("previews a few names and counts the rest", () => {
    const { result } = renderHook(() => useClusterRun());
    const names = Array.from(
      { length: 50 },
      (_, index) => `event-${String(index)}`,
    );

    expect(result.current.previewEvents(names)).toMatch(/, \+\d+$/u);
    expect(result.current.previewEvents(["a", "b"])).toBe("a, b");
  });

  it("keeps a marker that is alone and counts a run", () => {
    const { result } = renderHook(() => useClusterRun());
    const first = marker("a");
    const data = { names: ["a", "b"], records: [] };
    const bar = { data, end: AT.getTime(), title: "a, b" };

    expect(result.current.toCluster(first, [first], bar)).toBe(first);
    expect(result.current.toCluster(first, [first, marker("b")], bar).id).toBe(
      "a+2",
    );
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useClusterRun());
    const first = result.current;

    rerender();

    expect(result.current.collectRun).toBe(first.collectRun);
    expect(result.current.previewEvents).toBe(first.previewEvents);
    expect(result.current.toCluster).toBe(first.toCluster);
  });
});
