import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { LayoutGroupsProvider } from "../../../components/layouts/layouts/components/layout-groups-provider/layout-groups-provider";

import { useLayoutGroupExpansion } from "./use-layout-group-expansion";

import type { ReactNode } from "react";

describe(useLayoutGroupExpansion, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutGroupExpansion());

    expect(result.current).toStrictEqual({
      groups: expect.objectContaining({ provided: true }),
    });
  });

  it("starts with the groups it is given open", () => {
    const { result } = renderHook(() => useLayoutGroupExpansion(["a"]));

    expect([...result.current.groups.state.expanded]).toStrictEqual(["a"]);
  });

  it("starts with nothing to open or close", () => {
    const { result } = renderHook(() => useLayoutGroupExpansion());

    expect(result.current.groups.provided).toBe(true);
    expect(result.current.groups.state.expanded.size).toBe(0);
    expect(result.current.groups.canCollapse([0])).toBe(false);
    expect(result.current.groups.canExpand([0])).toBe(false);
  });

  it("opens every group of a level, or closes them, on request", () => {
    const { result } = renderHook(() => useLayoutGroupExpansion());

    act(() => {
      result.current.groups.dispatch({
        firstPath: ["a"],
        groupIds: ["a", "b", "a|a1"],
        groupLevels: [0, 0, 1],
        type: "reset",
      });
    });

    expect(result.current.groups.canCollapse([0, 1])).toBe(false);
    expect(result.current.groups.canExpand([0, 1])).toBe(true);

    act(() => {
      result.current.groups.expandAll([0, 1]);
    });

    expect(result.current.groups.state.expanded.size).toBe(3);
    expect(result.current.groups.canExpand([0, 1])).toBe(false);

    act(() => {
      result.current.groups.collapseAll([0, 1]);
    });

    expect(result.current.groups.state.expanded.size).toBe(0);
    expect(result.current.groups.canCollapse([0, 1])).toBe(false);
  });

  it("opens and closes one group by its id", () => {
    const { result } = renderHook(() => useLayoutGroupExpansion());

    act(() => {
      result.current.groups.dispatch({ id: "a", type: "toggle" });
    });

    expect(result.current.groups.state.expanded.has("a")).toBe(true);
    expect(result.current.groups.state.touched).toBe(true);

    act(() => {
      result.current.groups.dispatch({ id: "a", type: "toggle" });
    });

    expect(result.current.groups.state.expanded.has("a")).toBe(false);
  });

  it("shares the state a provider holds, so two layouts open the same groups", () => {
    const wrapper = ({ children }: { children: ReactNode }): ReactNode =>
      createElement(LayoutGroupsProvider, null, children);
    const { result } = renderHook(
      () => ({
        first: useLayoutGroupExpansion(),
        second: useLayoutGroupExpansion(),
      }),
      { wrapper },
    );

    act(() => {
      result.current.first.groups.dispatch({ id: "a", type: "toggle" });
    });

    expect(result.current.second.groups.state.expanded.has("a")).toBe(true);
    expect(result.current.second.groups).toBe(result.current.first.groups);
  });
});
