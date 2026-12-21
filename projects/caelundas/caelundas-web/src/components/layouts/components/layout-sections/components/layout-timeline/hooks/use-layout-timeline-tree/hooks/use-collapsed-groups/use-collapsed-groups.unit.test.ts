import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCollapsedGroups } from "./use-collapsed-groups";

const IDS = ["a", "b", "c"];

describe(useCollapsedGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useCollapsedGroups(IDS, new Set(["a"]), vi.fn()),
    );

    expect(result.current).toStrictEqual({
      collapsedGroups: ["b", "c"],
      onCollapsedGroupsChange: expect.any(Function),
      toggle: expect.any(Function),
    });
  });

  it("toggles the ids the Gantt closed or opened", () => {
    const dispatch = vi.fn();
    const { result } = renderHook(() =>
      useCollapsedGroups(IDS, new Set(["a"]), dispatch),
    );

    // b opens, a closes.
    result.current.onCollapsedGroupsChange(["c", "a"]);

    expect(dispatch.mock.calls.map(([action]) => action)).toStrictEqual([
      { id: "b", type: "toggle" },
      { id: "a", type: "toggle" },
    ]);
  });

  it("keeps its handler and list across a rerender", () => {
    const expanded = new Set(["a"]);
    const dispatch = vi.fn();
    const { rerender, result } = renderHook(() =>
      useCollapsedGroups(IDS, expanded, dispatch),
    );
    const first = result.current;

    rerender();

    expect(result.current.collapsedGroups).toBe(first.collapsedGroups);
    expect(result.current.onCollapsedGroupsChange).toBe(
      first.onCollapsedGroupsChange,
    );
  });
});
