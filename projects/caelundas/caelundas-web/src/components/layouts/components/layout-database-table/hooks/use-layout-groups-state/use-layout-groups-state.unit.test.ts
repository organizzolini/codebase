import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";

import { useLayoutGroupsState } from "./use-layout-groups-state";

import type { LayoutGroupsState } from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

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
          firstPath: ["a"],
          groupIds: ["a", "b"],
          groupLevels: [0, 1],
          type: "reset",
        }).picked,
      ).toStrictEqual([]);
    });

    it("is untouched until a group is toggled or opened or closed in bulk, and again after a reset", () => {
      const levels = [0];
      const data = {
        firstPath: ["a"],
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

    it("loads a list a page past what shows, by its own id", () => {
      const more = reduceLayoutGroups(state, {
        listId: "a",
        shown: 100,
        type: "more",
      });

      expect([...more.limits]).toStrictEqual([["a", 200]]);
    });

    it("opens only the first path again when the data is reset", () => {
      const reset = reduceLayoutGroups(
        reduceLayoutGroups(
          reduceLayoutGroups(state, { levels: [0, 1], type: "expand-all" }),
          {
            listId: "a",
            shown: 100,
            type: "more",
          },
        ),
        {
          firstPath: ["a"],
          groupIds: ["a", "b"],
          groupLevels: [0, 1],
          type: "reset",
        },
      );

      expect([...reset.expanded]).toStrictEqual(["a"]);
      expect(reset.limits.size).toBe(0);
    });

    it("keeps which groups are open when a layout registers the groups already known", () => {
      const first = reduceLayoutGroups(state, {
        firstPath: ["a"],
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });
      const opened = reduceLayoutGroups(first, { id: "b", type: "toggle" });

      expect(
        reduceLayoutGroups(opened, {
          firstPath: ["a"],
          groupIds: ["a", "b"],
          groupLevels: [0, 1],
          type: "register",
        }),
      ).toBe(opened);
    });

    it("opens only the first path of groups it does not know, keeping the rest", () => {
      const first = reduceLayoutGroups(state, {
        firstPath: ["a"],
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });
      const registered = reduceLayoutGroups(
        reduceLayoutGroups(first, { id: "b", type: "toggle" }),
        {
          firstPath: ["x"],
          groupIds: ["x", "y"],
          groupLevels: [0, 1],
          type: "register",
        },
      );

      expect(registered.groupIds).toStrictEqual(["x", "y"]);
      expect([...registered.expanded].toSorted()).toStrictEqual([
        "a",
        "b",
        "x",
      ]);
    });

    it("keeps a closed group closed when another layout registers and the first comes back", () => {
      const first = reduceLayoutGroups(state, {
        firstPath: ["a"],
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });
      const closed = reduceLayoutGroups(first, { id: "a", type: "toggle" });
      const away = reduceLayoutGroups(closed, {
        firstPath: ["x"],
        groupIds: ["x", "y"],
        groupLevels: [0, 1],
        type: "register",
      });
      const back = reduceLayoutGroups(away, {
        firstPath: ["a"],
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "register",
      });

      expect(back.groupIds).toStrictEqual(["a", "b"]);
      expect(back.expanded.has("a")).toBe(false);
      expect(back.expanded.has("x")).toBe(true);
    });

    it("takes the groups of the new data on a reset", () => {
      const reset = reduceLayoutGroups(state, {
        firstPath: ["x"],
        groupIds: ["x", "y"],
        groupLevels: [0, 1],
        type: "reset",
      });

      expect(reset.groupIds).toStrictEqual(["x", "y"]);
      expect([...reset.expanded]).toStrictEqual(["x"]);
    });

    it("is the same state when a reset or the sizes change nothing", () => {
      const first = reduceLayoutGroups(state, {
        firstPath: ["a"],
        groupIds: ["a", "b"],
        groupLevels: [0, 1],
        type: "reset",
      });

      expect(
        reduceLayoutGroups(first, {
          firstPath: ["a"],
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
});
