import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutCalendarGroups } from "./use-layout-calendar-groups";

const OPTIONS = {
  colorOf: undefined,
  dispatch: vi.fn(),
  expanded: new Set<string>(),
  facets: [],
  groupColors: undefined,
  grouping: [],
  groups: null,
};

describe(useLayoutCalendarGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarGroups(OPTIONS));

    expect(result.current).toStrictEqual({
      value: {
        colorOf: undefined,
        expanded: OPTIONS.expanded,
        fields: [],
        groupColors: undefined,
        grouping: [],
        groups: null,
        open: expect.any(Function),
        toggle: expect.any(Function),
      },
    });
  });

  it("keeps what it shares the same across renders", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutCalendarGroups(OPTIONS),
    );
    const first = result.current.value;

    rerender();

    expect(result.current.value).toBe(first);
  });

  it("keeps its handlers the same when what is open changes", () => {
    const { rerender, result } = renderHook(
      (expanded: ReadonlySet<string>) =>
        useLayoutCalendarGroups({ ...OPTIONS, expanded }),
      { initialProps: new Set<string>() },
    );
    const first = result.current.value.open;

    rerender(new Set(["/0:tag-mars"]));

    expect(result.current.value.open).toBe(first);
  });

  it("opens groups on top of a set, and toggles one, through the dispatch", () => {
    const { result } = renderHook(() => useLayoutCalendarGroups(OPTIONS));
    const before = new Set(["/0:tag-sun"]);

    result.current.value.toggle("/0:tag-mars");
    result.current.value.open(["/0:tag-venus"], before);

    expect(OPTIONS.dispatch).toHaveBeenNthCalledWith(1, {
      id: "/0:tag-mars",
      type: "toggle",
    });
    expect(OPTIONS.dispatch).toHaveBeenNthCalledWith(2, {
      base: before,
      ids: ["/0:tag-venus"],
      type: "open",
    });
  });
});
