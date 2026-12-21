import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";

import { useLayoutGroupsState } from "./use-layout-groups-state";

import type { LayoutGroupsState } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

const { areSameIds, getCollapseActions, reduceLayoutGroups, toggleExpanded } =
  renderHook(() => useLayoutGroupsState()).result.current;

describe(useLayoutGroupsState, () => {
  describe(areSameIds, () => {
    it("is true for the same ids in the same order", () => {
      expect(areSameIds(["a", "b"], ["a", "b"])).toBe(true);
      expect(areSameIds([], [])).toBe(true);
    });

    it("is false for other ids, another order, or another length", () => {
      expect(areSameIds(["a", "b"], ["b", "a"])).toBe(false);
      expect(areSameIds(["a"], ["a", "b"])).toBe(false);
      expect(areSameIds(["a"], ["c"])).toBe(false);
    });
  });

  describe(getCollapseActions, () => {
    const groups = {
      groupIds: ["a", "b", "c"],
      groupLevels: [0, 1, 1],
    };
    const both = [0, 1];

    it("offers only opening when no group is open", () => {
      expect(
        getCollapseActions({ ...groups, expanded: new Set() }, both),
      ).toStrictEqual({
        canCollapse: false,
        canExpand: true,
      });
    });

    it("offers only closing when every group is open", () => {
      expect(
        getCollapseActions(
          { ...groups, expanded: new Set(groups.groupIds) },
          both,
        ),
      ).toStrictEqual({ canCollapse: true, canExpand: false });
    });

    it("offers both when the groups are mixed", () => {
      expect(
        getCollapseActions({ ...groups, expanded: new Set(["b"]) }, both),
      ).toStrictEqual({
        canCollapse: true,
        canExpand: true,
      });
    });

    it("offers neither when there are no groups", () => {
      expect(
        getCollapseActions(
          { expanded: new Set(), groupIds: [], groupLevels: [] },
          both,
        ),
      ).toStrictEqual({ canCollapse: false, canExpand: false });
    });

    it("offers closing a group open in one place, and opening one closed there", () => {
      expect(
        getCollapseActions(
          { ...groups, expanded: new Set(["2026-12-15/0:a"]) },
          both,
        ).canCollapse,
      ).toBe(true);
      expect(
        getCollapseActions(
          {
            ...groups,
            expanded: new Set([...groups.groupIds, "!2026-12-15/0:a"]),
          },
          both,
        ).canExpand,
      ).toBe(true);
    });

    it("ignores an open id that is no group", () => {
      expect(
        getCollapseActions({ ...groups, expanded: new Set(["gone"]) }, both),
      ).toStrictEqual({
        canCollapse: false,
        canExpand: true,
      });
    });

    it("judges only the groups at the levels given", () => {
      const expanded = new Set(["a"]);

      expect(getCollapseActions({ ...groups, expanded }, [0])).toStrictEqual({
        canCollapse: true,
        canExpand: false,
      });
      expect(getCollapseActions({ ...groups, expanded }, [1])).toStrictEqual({
        canCollapse: false,
        canExpand: true,
      });
    });
  });

  describe(reduceLayoutGroups, () => {
    const state: LayoutGroupsState = {
      ...INITIAL_LAYOUT_GROUPS,
      groupIds: ["a", "b"],
      groupLevels: [0, 1],
    };

    it("opens every group of the levels, and closes them all", () => {
      const open = reduceLayoutGroups(state, {
        levels: [0, 1],
        type: "expand-all",
      });

      expect([...open.expanded]).toStrictEqual(["a", "b"]);
      expect(
        reduceLayoutGroups(open, { levels: [0, 1], type: "collapse-all" })
          .expanded.size,
      ).toBe(0);
    });

    it("tells each Expand all from the last by a serial, with the levels it opens", () => {
      const first = reduceLayoutGroups(state, {
        levels: [0],
        type: "expand-all",
      });
      const second = reduceLayoutGroups(first, {
        levels: [0, 1],
        type: "expand-all",
      });

      expect(state.expansion).toBeNull();
      expect(first.expansion).toStrictEqual({ levels: [0], serial: 1 });
      expect(second.expansion).toStrictEqual({ levels: [0, 1], serial: 2 });
      expect(
        reduceLayoutGroups(second, { levels: [0], type: "collapse-all" })
          .expansion,
      ).toStrictEqual({ levels: [0, 1], serial: 2 });
    });

    it("leaves the groups of other levels as they are", () => {
      const open = reduceLayoutGroups(state, {
        levels: [1],
        type: "expand-all",
      });

      expect([...open.expanded]).toStrictEqual(["b"]);

      const both = reduceLayoutGroups(open, {
        levels: [0],
        type: "expand-all",
      });

      expect([...both.expanded].toSorted()).toStrictEqual(["a", "b"]);
      expect([
        ...reduceLayoutGroups(both, { levels: [0], type: "collapse-all" })
          .expanded,
      ]).toStrictEqual(["b"]);
    });

    it("opens a closed group, and closes an open one", () => {
      const open = reduceLayoutGroups(state, { id: "a", type: "toggle" });

      expect([...open.expanded]).toStrictEqual(["a"]);
      expect(
        reduceLayoutGroups(open, { id: "a", type: "toggle" }).expanded.size,
      ).toBe(0);
    });

    it("toggles on the groups a layout shows when it hands them over", () => {
      const open = reduceLayoutGroups(
        { ...state, expanded: new Set(["a", "b"]) },
        { base: new Set(), id: "a", type: "toggle" },
      );

      expect([...open.expanded]).toStrictEqual(["a"]);
    });

    it("opens or closes the levels over the groups a layout shows when it hands them over", () => {
      const lazy = { ...state, expanded: new Set(["a", "b"]) };
      const base = new Set<string>();
      const open = reduceLayoutGroups(lazy, {
        base,
        levels: [0],
        type: "expand-all",
      });

      expect([...open.expanded]).toStrictEqual(["a"]);
      expect(
        reduceLayoutGroups(open, {
          base: open.expanded,
          levels: [0],
          type: "collapse-all",
        }).expanded.size,
      ).toBe(0);
    });

    it("remembers a group opened by name and forgets it once closed", () => {
      const named = { color: "red", id: "a", label: "Alpha" };
      const open = reduceLayoutGroups(state, {
        id: "a",
        picked: named,
        type: "toggle",
      });

      expect(open.picked).toStrictEqual([named]);
      expect(
        reduceLayoutGroups(open, { id: "a", type: "toggle" }).picked,
      ).toStrictEqual([]);
    });

    it("does not remember a group opened without a name", () => {
      expect(
        reduceLayoutGroups(state, { id: "a", type: "toggle" }).picked,
      ).toStrictEqual([]);
    });

    it("opens the groups named and remembers the last, once", () => {
      const named = { color: undefined, id: "b", label: "Beta" };
      const open = reduceLayoutGroups(state, {
        ids: ["a", "b"],
        picked: named,
        type: "open",
      });

      expect([...open.expanded]).toStrictEqual(["a", "b"]);
      expect(open.picked).toStrictEqual([named]);
      expect(open.touched).toBe(true);
      expect(
        reduceLayoutGroups(open, {
          ids: ["a", "b"],
          picked: named,
          type: "open",
        }).picked,
      ).toStrictEqual([named]);
    });

    it("opens the groups named over the ones a layout shows", () => {
      const open = reduceLayoutGroups(
        { ...state, expanded: new Set(["x"]) },
        {
          base: new Set(),
          ids: ["a"],
          picked: { color: undefined, id: "a", label: "Alpha" },
          type: "open",
        },
      );

      expect([...open.expanded]).toStrictEqual(["a"]);
    });

    it("forgets a remembered group a bulk change closes", () => {
      const open = reduceLayoutGroups(state, {
        ids: ["a", "b"],
        picked: { color: undefined, id: "b", label: "Beta" },
        type: "open",
      });

      expect(
        reduceLayoutGroups(open, { levels: [1], type: "collapse-all" }).picked,
      ).toStrictEqual([]);
      expect(
        reduceLayoutGroups(open, { levels: [0], type: "collapse-all" }).picked,
      ).toHaveLength(1);
    });

    it("forgets every remembered group when the data is reset", () => {
      const open = reduceLayoutGroups(state, {
        ids: ["a"],
        picked: { color: undefined, id: "a", label: "Alpha" },
        type: "open",
      });

      expect(
        reduceLayoutGroups(open, {
          groupIds: ["a", "b"],
          groupLevels: [0, 1],
          type: "reset",
        }).picked,
      ).toStrictEqual([]);
    });

    it("is untouched until a group is toggled or opened or closed in bulk, and again after a reset", () => {
      const levels = [0];
      const data = {
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
      };

      expect(state.touched).toBe(false);
      expect(
        reduceLayoutGroups(state, { id: "a", type: "toggle" }).touched,
      ).toBe(true);
      expect(
        reduceLayoutGroups(state, { levels, type: "expand-all" }).touched,
      ).toBe(true);
      expect(
        reduceLayoutGroups(state, { levels, type: "collapse-all" }).touched,
      ).toBe(true);

      const touched = reduceLayoutGroups(state, { id: "a", type: "toggle" });

      expect(
        reduceLayoutGroups(touched, { ...data, type: "register" }).touched,
      ).toBe(true);
      expect(
        reduceLayoutGroups(touched, { ...data, type: "reset" }).touched,
      ).toBe(false);
    });

    it("drops the open ids a loaded level no longer holds, for the link to follow, and nothing when none go", () => {
      const open = { ...state, expanded: new Set(["a", "gone"]) };
      const pruned = reduceLayoutGroups(open, { ids: ["a"], type: "prune" });

      expect([...pruned.expanded]).toStrictEqual(["a"]);
      expect(pruned.touched).toBe(true);
      expect(reduceLayoutGroups(pruned, { ids: ["a"], type: "prune" })).toBe(
        pruned,
      );
    });

    it("keeps the open groups when the data is reset, and opens none new", () => {
      const reset = reduceLayoutGroups(
        reduceLayoutGroups(state, { levels: [0, 1], type: "expand-all" }),
        {
          groupIds: ["a", "b"],
          groupLevels: [0, 1],
          type: "reset",
        },
      );

      expect([...reset.expanded].toSorted()).toStrictEqual(["a", "b"]);
    });

    it("keeps which groups are open when a layout registers the groups already known", () => {
      const first = reduceLayoutGroups(state, {
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });
      const opened = reduceLayoutGroups(first, { id: "b", type: "toggle" });

      expect(
        reduceLayoutGroups(opened, {
          groupIds: ["a", "b"],
          groupLevels: [0, 1],
          type: "register",
        }),
      ).toBe(opened);
    });

    it("registers groups it does not know without opening any, keeping the open ones", () => {
      const first = reduceLayoutGroups(state, {
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });
      const registered = reduceLayoutGroups(
        reduceLayoutGroups(first, { id: "b", type: "toggle" }),
        {
          groupIds: ["x", "y"],
          groupLevels: [0, 1],
          type: "register",
        },
      );

      expect(registered.groupIds).toStrictEqual(["x", "y"]);
      expect([...registered.expanded]).toStrictEqual(["b"]);
    });

    it("keeps the open groups as they are when another layout registers and the groups come back", () => {
      const first = reduceLayoutGroups(state, {
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });
      const closed = reduceLayoutGroups(first, { id: "a", type: "toggle" });
      const away = reduceLayoutGroups(closed, {
        groupIds: ["x", "y"],
        groupLevels: [0, 1],
        type: "register",
      });
      const back = reduceLayoutGroups(away, {
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "register",
      });

      expect(back.groupIds).toStrictEqual(["a", "b"]);
      expect([...back.expanded]).toStrictEqual(["a"]);
    });

    it("takes the groups of the new data on a reset", () => {
      const reset = reduceLayoutGroups(state, {
        groupIds: ["x", "y"],
        groupLevels: [0, 1],
        type: "reset",
      });

      expect(reset.groupIds).toStrictEqual(["x", "y"]);
      expect([...reset.expanded]).toStrictEqual([]);
    });

    it("is the same state when a reset or the sizes change nothing", () => {
      const first = reduceLayoutGroups(state, {
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });

      expect(
        reduceLayoutGroups(first, {
          groupIds: ["a", "b"],
          groupLevels: [0, 1],
          type: "reset",
        }),
      ).toBe(first);
    });
  });

  describe(toggleExpanded, () => {
    it("opens a closed group and closes an open one, leaving the input as it was", () => {
      const none = new Set<string>();
      const open = toggleExpanded(none, "a");

      expect([...open]).toStrictEqual(["a"]);
      expect([...toggleExpanded(open, "a")]).toStrictEqual([]);
      expect(none.size).toBe(0);
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useLayoutGroupsState());
    const first = result.current;

    rerender();

    expect(result.current.areSameIds).toBe(first.areSameIds);
    expect(result.current.getCollapseActions).toBe(first.getCollapseActions);
    expect(result.current.reduceLayoutGroups).toBe(first.reduceLayoutGroups);
    expect(result.current.toggleExpanded).toBe(first.toggleExpanded);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutGroupsState());

    expect(result.current).toStrictEqual({
      areSameIds: expect.any(Function),
      getCollapseActions: expect.any(Function),
      reduceLayoutGroups: expect.any(Function),
      toggleExpanded: expect.any(Function),
    });
  });

  describe("places", () => {
    const start: LayoutGroupsState = {
      ...INITIAL_LAYOUT_GROUPS,
      expanded: new Set(["/0:a"]),
      groupIds: ["/0:a", "/0:b"],
      groupLevels: [0, 0],
    };

    it("closes one group in one place, and every level's Expand all opens it again", () => {
      const closed = reduceLayoutGroups(start, {
        id: "/0:a",
        place: "2026-12-15",
        type: "toggle",
      });

      expect([...closed.expanded]).toStrictEqual(["/0:a", "!2026-12-15/0:a"]);

      const opened = reduceLayoutGroups(closed, {
        levels: [0],
        type: "expand-all",
      });

      expect([...opened.expanded]).toStrictEqual(["/0:a", "/0:b"]);
    });

    it("opens whole places, and Collapse all closes them", () => {
      const opened = reduceLayoutGroups(start, {
        isOpen: true,
        places: ["w2026-12-13"],
        type: "place",
      });

      expect([...opened.expanded]).toStrictEqual(["/0:a", "w2026-12-13/*"]);
      expect(opened.touched).toBe(true);

      const closed = reduceLayoutGroups(opened, {
        levels: [0],
        type: "collapse-all",
      });

      expect(getCollapseActions(closed, [0])).toStrictEqual({
        canCollapse: false,
        canExpand: true,
      });
    });

    it("is the same state when filling finds every place chosen", () => {
      const chosen = {
        ...start,
        expanded: new Set(["!w2026-12-13/0:a"]),
      };

      expect(
        reduceLayoutGroups(chosen, {
          isFilling: true,
          isOpen: true,
          places: ["w2026-12-13"],
          type: "place",
        }),
      ).toBe(chosen);
    });
  });
});
