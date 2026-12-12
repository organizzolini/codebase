import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupLists } from "./use-group-lists";

import type { TimelineRows } from "../../../../../../../../../components/layouts/layout-timeline/layout-timeline.types";

const ROWS: TimelineRows = {
  counts: new Map(),
  events: [],
  groups: new Map([
    ["/0:a", { fallback: false, key: "a", level: 0 }],
    ["/0:a/1:x", { fallback: false, key: "x", level: 1 }],
  ]),
  resources: [
    {
      children: [{ children: [], id: "/0:a/1:x", title: "x" }],
      id: "/0:a",
      title: "a",
    },
  ],
};

describe(useGroupLists, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupLists(ROWS));

    expect(result.current).toStrictEqual({
      firstPath: ["/0:a", "/0:a/1:x"],
      groupIds: ["/0:a", "/0:a/1:x"],
      groupLevels: [0, 1],
    });
  });

  it("returns the same lists across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupLists(ROWS));
    const first = result.current;

    rerender();

    expect(result.current.firstPath).toBe(first.firstPath);
    expect(result.current.groupIds).toBe(first.groupIds);
    expect(result.current.groupLevels).toBe(first.groupLevels);
  });

  it("lists nothing for rows with no groups", () => {
    const { result } = renderHook(() =>
      useGroupLists({ ...ROWS, groups: new Map(), resources: [] }),
    );

    expect(result.current).toStrictEqual({
      firstPath: [],
      groupIds: [],
      groupLevels: [],
    });
  });
});
