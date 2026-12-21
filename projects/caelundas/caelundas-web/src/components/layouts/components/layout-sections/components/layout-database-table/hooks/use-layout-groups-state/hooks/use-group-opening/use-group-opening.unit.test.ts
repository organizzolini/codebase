import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";

import { useGroupOpening } from "./use-group-opening";

import type { UseGroupOpeningOptions } from "./use-group-opening.types";

const OPTIONS: UseGroupOpeningOptions = {
  keepPickedGroups: () => [],
  toggleExpanded: (expanded, id) => new Set([...expanded, id]),
};

describe(useGroupOpening, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupOpening(OPTIONS));

    expect(result.current).toStrictEqual({
      openGroups: expect.any(Function),
      placeGroups: expect.any(Function),
      pruneGroups: expect.any(Function),
      toggleGroup: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupOpening(OPTIONS));
    const first = result.current;

    rerender();

    expect(result.current.openGroups).toBe(first.openGroups);
    expect(result.current.placeGroups).toBe(first.placeGroups);
    expect(result.current.pruneGroups).toBe(first.pruneGroups);
    expect(result.current.toggleGroup).toBe(first.toggleGroup);
  });

  it("opens groups on top of the open ones, or of the set given", () => {
    const { openGroups } = renderHook(() => useGroupOpening(OPTIONS)).result
      .current;
    const state = { ...INITIAL_LAYOUT_GROUPS, expanded: new Set(["a"]) };

    expect([
      ...openGroups(state, { ids: ["b"], type: "open" }).expanded,
    ]).toStrictEqual(["a", "b"]);
    expect([
      ...openGroups(state, { base: new Set(["c"]), ids: ["b"], type: "open" })
        .expanded,
    ]).toStrictEqual(["c", "b"]);
  });

  it("prunes to the ids given, and keeps the same state when none goes", () => {
    const { pruneGroups } = renderHook(() => useGroupOpening(OPTIONS)).result
      .current;
    const state = { ...INITIAL_LAYOUT_GROUPS, expanded: new Set(["a", "b"]) };

    expect(pruneGroups(state, { ids: ["b", "a"], type: "prune" })).toBe(state);
    expect([
      ...pruneGroups(state, { ids: ["a"], type: "prune" }).expanded,
    ]).toStrictEqual(["a"]);
  });

  it("toggles a group open, and closes it again", () => {
    const { toggleGroup } = renderHook(() => useGroupOpening(OPTIONS)).result
      .current;

    expect([
      ...toggleGroup(INITIAL_LAYOUT_GROUPS, { id: "a", type: "toggle" })
        .expanded,
    ]).toStrictEqual(["a"]);
  });
});
