import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutCalendarGroups } from "./use-layout-calendar-groups";

const OPTIONS = {
  colorOf: undefined,
  dispatch: vi.fn(),
  expanded: new Set<string>(),
  failed: new Set<string>(["/0:Lost"]),
  groupColors: undefined,
  grouping: { facets: [] },
  groups: null,
  icons: false,
  spans: undefined,
  valuedAttributes: [],
};

describe(useLayoutCalendarGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarGroups(OPTIONS));

    expect(result.current).toStrictEqual({
      value: {
        colorOf: undefined,
        expanded: OPTIONS.expanded,
        failed: OPTIONS.failed,
        fields: [],
        groupColors: undefined,
        grouping: { facets: [] },
        groups: null,
        icons: false,
        setPlaces: expect.any(Function),
        spans: undefined,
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
    const first = result.current.value.setPlaces;

    rerender(new Set(["/0:attribute-mars"]));

    expect(result.current.value.setPlaces).toBe(first);
  });

  it("opens places, and toggles one group in one place, through the dispatch", () => {
    const { result } = renderHook(() => useLayoutCalendarGroups(OPTIONS));

    result.current.value.toggle("2026-12-15", "/0:attribute-mars");
    result.current.value.setPlaces(["a2026-12-15"], true);

    expect(OPTIONS.dispatch).toHaveBeenNthCalledWith(1, {
      id: "/0:attribute-mars",
      place: "2026-12-15",
      type: "toggle",
    });
    expect(OPTIONS.dispatch).toHaveBeenNthCalledWith(2, {
      isOpen: true,
      places: ["a2026-12-15"],
      type: "place",
    });
  });
});
