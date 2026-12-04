import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTimelineLayout } from "./use-timeline-layout";

const OPTIONS = {
  facets: [],
  grouping: [],
  scale: "month",
  zoom: 1,
} as const;

describe(useTimelineLayout, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTimelineLayout([], OPTIONS));

    expect(result.current).toStrictEqual({
      columns: expect.any(Array) as unknown,
      layout: expect.any(Object) as unknown,
      rows: expect.any(Object) as unknown,
    });
  });

  it("lays an ungrouped timeline out on one row", () => {
    const { result } = renderHook(() => useTimelineLayout([], OPTIONS));

    expect(result.current.rows.resources).toHaveLength(1);
    expect(result.current.columns).toHaveLength(1);
  });
});
