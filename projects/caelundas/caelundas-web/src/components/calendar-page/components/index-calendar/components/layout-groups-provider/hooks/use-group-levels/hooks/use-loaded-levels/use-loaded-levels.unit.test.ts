import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  emptyStore,
  mergeEvents,
  mergePages,
} from "../use-group-level-store/calendar-group-store.utilities";

import { useLoadedLevels } from "./use-loaded-levels";

import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../../../calendar-frame/events-api.types";

const { toLoadedGroups, toPages } = renderHook(() => useLoadedLevels()).result
  .current;

const EVENTS: EventPageRead = {
  events: [],
  page: { count: 1, page: 1, size: 100, total: 0 },
};

/**
 * One page of a level that holds every group it has.
 */
function level(parent: string, nodes: GroupNodeRead[]): GroupPageRead {
  return {
    nodes,
    page: { count: 1, page: 1, size: 100, total: nodes.length },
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

describe(useLoadedLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLoadedLevels());

    expect(result.current).toStrictEqual({
      toLoadedGroups: expect.any(Function),
      toPages: expect.any(Function),
    });
  });

  describe("toLoadedGroups", () => {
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

    it("holds the events read for one place apart from those read for everywhere", () => {
      const read = {
        events: [],
        page: { count: 1, page: 1, size: 100, total: 0 },
      };
      const store = mergeEvents(
        mergePages(emptyStore("k"), [
          level("", [node("/0:a", false), node("/0:b", false)]),
        ]),
        { parent: "2026-03/0:a", read },
      );
      const [first, second] = toLoadedGroups(store, "") ?? [];

      expect(first?.events).toBeNull();
      expect(first?.placeEvents).toStrictEqual(new Map([["2026-03", read]]));
      expect(second).not.toHaveProperty("placeEvents");
    });

    it("carries the counts and values a group arrived with", () => {
      const store = mergePages(emptyStore("k"), [
        level("", [
          {
            ...node("/0:a", false),
            columnCounts: [2],
            periodCounts: [{ count: 1, period: "2026-03-01" }],
            spanCounts: [3, 0],
            values: [{ metric: "count", previous: null, value: 1 }],
          },
        ]),
      ]);

      expect(toLoadedGroups(store, "")?.[0]).toMatchObject({
        columnCounts: [2],
        periodCounts: [{ count: 1, period: "2026-03-01" }],
        spanCounts: [3, 0],
        values: [{ metric: "count", previous: null, value: 1 }],
      });
    });
  });

  describe("toPages", () => {
    it("gives each level's page by its parent", () => {
      const store = mergePages(emptyStore("k"), [
        level("", [node("/0:a", false)]),
      ]);

      expect(toPages(store).get("")).toStrictEqual({
        count: 1,
        page: 1,
        size: 100,
        total: 1,
      });
    });
  });
});
