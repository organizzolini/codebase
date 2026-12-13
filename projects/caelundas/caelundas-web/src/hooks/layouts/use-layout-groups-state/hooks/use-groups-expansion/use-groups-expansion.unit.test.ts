import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../../use-layout-group-expansion/use-layout-group-expansion.constants";

import { useGroupsExpansion } from "./use-groups-expansion";

describe(useGroupsExpansion, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupsExpansion());

    expect(result.current).toStrictEqual({
      getCollapseActions: expect.any(Function),
      keepPickedGroups: expect.any(Function),
      setLevelsExpanded: expect.any(Function),
      toggleExpanded: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupsExpansion());
    const first = result.current;

    rerender();

    expect(result.current.getCollapseActions).toBe(first.getCollapseActions);
    expect(result.current.keepPickedGroups).toBe(first.keepPickedGroups);
    expect(result.current.setLevelsExpanded).toBe(first.setLevelsExpanded);
    expect(result.current.toggleExpanded).toBe(first.toggleExpanded);
  });

  it("offers closing while one group of the levels is open", () => {
    const { getCollapseActions } = renderHook(() => useGroupsExpansion()).result
      .current;

    expect(
      getCollapseActions(
        { expanded: new Set(["a"]), groupIds: ["a", "b"], groupLevels: [0, 0] },
        [0],
      ),
    ).toStrictEqual({ canCollapse: true, canExpand: true });
  });

  it("keeps the picked groups still open, with one more when it is open", () => {
    const { keepPickedGroups } = renderHook(() => useGroupsExpansion()).result
      .current;
    const kept = { color: undefined, id: "a", label: "A" };
    const added = { color: undefined, id: "b", label: "B" };
    const dropped = { color: undefined, id: "c", label: "C" };

    expect(
      keepPickedGroups({ picked: [kept, dropped] }, new Set(["a", "b"]), added),
    ).toStrictEqual([kept, added]);
  });

  it("opens the groups of the levels, then closes them", () => {
    const { setLevelsExpanded } = renderHook(() => useGroupsExpansion()).result
      .current;
    const state = {
      ...INITIAL_LAYOUT_GROUPS,
      groupIds: ["a", "b"],
      groupLevels: [0, 1],
    };
    const opened = setLevelsExpanded(state, {
      levels: [0],
      type: "expand-all",
    });

    expect([...opened.expanded]).toStrictEqual(["a"]);
    expect(opened.touched).toBe(true);
    expect(
      setLevelsExpanded(opened, { levels: [0], type: "collapse-all" }).expanded
        .size,
    ).toBe(0);
  });

  it("opens a closed group and closes an open one", () => {
    const { toggleExpanded } = renderHook(() => useGroupsExpansion()).result
      .current;

    expect([...toggleExpanded(new Set(), "a")]).toStrictEqual(["a"]);
    expect(toggleExpanded(new Set(["a"]), "a").size).toBe(0);
  });
});
