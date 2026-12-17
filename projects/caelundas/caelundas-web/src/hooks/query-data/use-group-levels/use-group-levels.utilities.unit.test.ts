import { describe, expect, it } from "vitest";

import {
  emptyStore,
  mergePages,
} from "../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-store.utilities";

import {
  expandDepth,
  listLoadedGroups,
  readOpened,
  toError,
  toLoadedGroups,
  toPages,
} from "./use-group-levels.utilities";

import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

const EVENTS: EventPageRead = {
  events: [],
  page: { count: 1, limit: 100, page: 1, total: 0 },
};

/**
 * One page of a level that holds every group it has.
 */
function level(parent: string, nodes: GroupNodeRead[]): GroupPageRead {
  return {
    nodes,
    page: { count: 1, limit: 100, page: 1, total: nodes.length },
    parent,
  };
}

/**
 * One group as the API answers it.
 */
function node(id: string, hasChildren: boolean, events = false): GroupNodeRead {
  return {
    count: 1,
    events: events ? EVENTS : null,
    hasChildren,
    id,
    key: id,
    label: id,
    level: 0,
  };
}

describe("use-group-levels utilities", () => {
  describe(readOpened, () => {
    it("lists the parents and the groups with events, never the top", () => {
      expect(
        readOpened([
          level("", [node("/0:a", true)]),
          level("/0:a", [
            node("/0:a/1:x", false, true),
            node("/0:a/1:y", false),
          ]),
        ]),
      ).toStrictEqual(["/0:a", "/0:a/1:x"]);
    });
  });

  describe(toError, () => {
    it("keeps an error and wraps anything else", () => {
      const error = new Error("no");

      expect(toError(error)).toBe(error);
      expect(toError("no").message).toBe("no");
    });
  });

  describe(toLoadedGroups, () => {
    it("leaves children null until loaded, and empty for a group without", () => {
      const store = mergePages(emptyStore("k"), [
        level("", [
          node("/0:a", true),
          node("/0:b", false),
          node("/0:c", true),
        ]),
        level("/0:c", [node("/0:c/1:x", false)]),
      ]);
      const groups = toLoadedGroups(store, "");

      expect(groups?.map((group) => group.children?.length)).toStrictEqual([
        undefined,
        0,
        1,
      ]);
      expect(toLoadedGroups(store, "/0:none")).toBeNull();
    });

    it("carries the counts and values a group arrived with", () => {
      const store = mergePages(emptyStore("k"), [
        level("", [
          {
            ...node("/0:a", false),
            columnCounts: [2],
            dayCounts: [{ count: 1, day: "2026-03-01" }],
            previews: [],
            values: [{ metric: "count", previous: null, value: 1 }],
          },
        ]),
      ]);

      expect(toLoadedGroups(store, "")?.[0]).toMatchObject({
        columnCounts: [2],
        dayCounts: [{ count: 1, day: "2026-03-01" }],
        previews: [],
        values: [{ metric: "count", previous: null, value: 1 }],
      });
    });
  });

  describe(toPages, () => {
    it("gives each level's page by its parent", () => {
      const store = mergePages(emptyStore("k"), [
        level("", [node("/0:a", false)]),
      ]);

      expect(toPages(store).get("")).toStrictEqual({
        count: 1,
        limit: 100,
        page: 1,
        total: 1,
      });
    });
  });

  describe(expandDepth, () => {
    it("counts the levels beneath the parent, and one more", () => {
      expect(expandDepth(3, "")).toBe(4);
      expect(expandDepth(3, "/0:a")).toBe(3);
      expect(expandDepth(3, "/0:a/1:x")).toBe(2);
      expect(expandDepth(3, "/0:a/1:x/2:y")).toBe(1);
    });
  });

  describe(listLoadedGroups, () => {
    const group = (
      id: string,
      level: number,
      children: LoadedGroup[],
    ): LoadedGroup => ({
      children,
      count: 1,
      events: null,
      hasChildren: children.length > 0,
      id,
      key: id,
      label: id,
      level,
    });

    it("lists every group loaded at every level, with its level, in the tree's order", () => {
      expect(
        listLoadedGroups([
          group("a", 0, [group("a-x", 1, []), group("a-y", 1, [])]),
          group("b", 0, []),
        ]),
      ).toStrictEqual({
        ids: ["a", "a-x", "a-y", "b"],
        levels: [0, 1, 1, 0],
      });
    });

    it("lists nothing when no group is loaded", () => {
      expect(listLoadedGroups([])).toStrictEqual({ ids: [], levels: [] });
    });
  });
});
