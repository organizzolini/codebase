import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";

import { useGroupsRegistry } from "./use-groups-registry";

describe(useGroupsRegistry, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupsRegistry());

    expect(result.current).toStrictEqual({
      areSameIds: expect.any(Function),
      registerLayoutGroups: expect.any(Function),
      resetLayoutGroups: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupsRegistry());
    const first = result.current;

    rerender();

    expect(result.current.areSameIds).toBe(first.areSameIds);
    expect(result.current.registerLayoutGroups).toBe(
      first.registerLayoutGroups,
    );
    expect(result.current.resetLayoutGroups).toBe(first.resetLayoutGroups);
  });

  it("compares ids by value and order", () => {
    const { areSameIds } = renderHook(() => useGroupsRegistry()).result.current;

    expect(areSameIds(["a", "b"], ["a", "b"])).toBe(true);
    expect(areSameIds(["a", "b"], ["b", "a"])).toBe(false);
  });

  it("opens the first path of groups not seen, and keeps the state when nothing changes", () => {
    const { registerLayoutGroups } = renderHook(() => useGroupsRegistry())
      .result.current;
    const data = {
      firstPath: ["a"],
      groupIds: ["a", "b"],
      groupLevels: [0, 1],
    };
    const registered = registerLayoutGroups(INITIAL_LAYOUT_GROUPS, data);

    expect([...registered.expanded]).toStrictEqual(["a"]);
    expect(registerLayoutGroups(registered, data)).toBe(registered);
  });

  it("starts over on a reset, and keeps the state when it would change nothing", () => {
    const { resetLayoutGroups } = renderHook(() => useGroupsRegistry()).result
      .current;
    const data = {
      firstPath: ["a"],
      groupIds: ["a", "b"],
      groupLevels: [0, 1],
    };
    const reset = resetLayoutGroups(
      { ...INITIAL_LAYOUT_GROUPS, expanded: new Set(["b"]), touched: true },
      data,
    );

    expect([...reset.expanded]).toStrictEqual(["a"]);
    expect(reset.touched).toBe(false);
    expect(resetLayoutGroups(reset, data)).toBe(reset);
  });
});
