import { describe, expect, it } from "vitest";

import {
  emptyStore,
  mergeEvents,
  mergePages,
} from "./hooks/use-group-level-store/calendar-group-store.utilities";
import {
  expandDepth,
  getPendingContents,
  listLoadedGroups,
  readOpened,
  toGroupPages,
  toLoadedGroups,
  toPages,
} from "./use-group-levels.utilities";

import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";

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

  describe(toPages, () => {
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

  describe(toGroupPages, () => {
    it("skips null group pages and appends trailing compare-only groups", () => {
      const pages = toGroupPages(
        [
          { eventPage: null, groupPage: null, timezone: "UTC", values: [] },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "alpha",
                  label: "Alpha",
                  values: [{ metric: "events", previous: null, value: 1 }],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "zeta",
                  label: "Zeta",
                  values: [{ metric: "events", previous: null, value: 2 }],
                },
                {
                  key: null,
                  label: "Other",
                  values: [],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 2 },
            },
            timezone: "UTC",
            values: [],
          },
        ],
        [
          { currentIndex: 0, parent: "" },
          { currentIndex: 1, parent: "", previousIndex: 2 },
        ],
        {
          days: ["2026-03-01", "2026-03-31"],
          extras: { compareToPrevious: true, metrics: ["events"] },
          grouping: { levels: ["body"] },
        },
      );

      expect(pages).toHaveLength(1);
      expect(pages[0]?.nodes.map((item) => item.key)).toStrictEqual([
        "alpha",
        "zeta",
        null,
      ]);
      expect(pages[0]?.nodes[0]?.values).toStrictEqual([
        { metric: "events", previous: 0, value: 1 },
      ]);
    });

    it("gives a group children while a level is left beneath it", () => {
      const pages = toGroupPages(
        [
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "aspect",
                  label: "Aspect",
                  values: [{ metric: "events", previous: null, value: 2 }],
                },
                {
                  key: "body-mars",
                  label: "Mars",
                  values: [{ metric: "events", previous: null, value: 1 }],
                },
                {
                  key: null,
                  label: "Other",
                  values: [{ metric: "events", previous: null, value: 1 }],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 3 },
            },
            timezone: "UTC",
            values: [],
          },
        ],
        [{ currentIndex: 0, parent: "" }],
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["aspect", "body"] },
        },
      );

      expect(
        pages[0]?.nodes.map((item) => [item.key, item.hasChildren]),
      ).toStrictEqual([
        ["aspect", true],
        ["body-mars", true],
        [null, true],
      ]);
    });

    it("defaults every zeroIfEmpty metric to 0 on empty compare sides while keeping non-zeroIfEmpty metrics null", () => {
      const pages = toGroupPages(
        [
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "alpha",
                  label: "Alpha",
                  values: [
                    { metric: "events", previous: null, value: 2 },
                    { metric: "duration", previous: null, value: 90 },
                    { metric: "unique-names", previous: null, value: 2 },
                    { metric: "average-duration", previous: null, value: 45 },
                    { metric: "first-start", previous: null, value: 1000 },
                  ],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "beta",
                  label: "Beta",
                  values: [
                    { metric: "events", previous: null, value: 3 },
                    { metric: "duration", previous: null, value: 120 },
                    { metric: "unique-names", previous: null, value: 1 },
                    { metric: "average-duration", previous: null, value: 40 },
                    { metric: "first-start", previous: null, value: 2000 },
                  ],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
        ],
        [{ currentIndex: 0, parent: "", previousIndex: 1 }],
        {
          days: ["2026-03-01", "2026-03-31"],
          extras: {
            compareToPrevious: true,
            metrics: [
              "events",
              "duration",
              "unique-names",
              "average-duration",
              "first-start",
            ],
            zeroIfEmpty: ["events", "duration", "unique-names"],
          },
          grouping: { levels: ["body"] },
        },
      );

      expect(pages[0]?.nodes[0]?.values).toStrictEqual([
        { metric: "events", previous: 0, value: 2 },
        { metric: "duration", previous: 0, value: 90 },
        { metric: "unique-names", previous: 0, value: 2 },
        { metric: "average-duration", previous: null, value: 45 },
        { metric: "first-start", previous: null, value: 1000 },
      ]);
      expect(pages[0]?.nodes[1]?.values).toStrictEqual([
        { metric: "events", previous: 3, value: 0 },
        { metric: "duration", previous: 120, value: 0 },
        { metric: "unique-names", previous: 1, value: 0 },
        { metric: "average-duration", previous: 40, value: null },
        { metric: "first-start", previous: 2000, value: null },
      ]);
    });
  });

  describe(getPendingContents, () => {
    const NONE = new Set<string>();
    const OPEN = { count: 2, failed: NONE, isOpen: true };
    const LEAF = { children: null, events: null, hasChildren: false, id: "g" };

    it("draws nothing for a closed group", () => {
      expect(getPendingContents(LEAF, { ...OPEN, isOpen: false })).toBeNull();
    });

    it("draws the events of an open leaf that has none read yet", () => {
      expect(getPendingContents(LEAF, OPEN)).toStrictEqual({
        kind: "events",
      });
    });

    it("draws nothing for a leaf with no events to read", () => {
      expect(getPendingContents(LEAF, { ...OPEN, count: 0 })).toBeNull();
    });

    it("draws groups for a group whose subgroups are not read yet", () => {
      expect(
        getPendingContents(
          { children: null, events: null, hasChildren: true, id: "g" },
          OPEN,
        ),
      ).toStrictEqual({ kind: "groups" });
    });

    it("draws nothing for a group whose subgroups are read and none", () => {
      expect(
        getPendingContents(
          { children: [], events: null, hasChildren: true, id: "g" },
          OPEN,
        ),
      ).toBeNull();
    });

    it("draws nothing for a group whose id failed and is not being retried", () => {
      expect(
        getPendingContents(LEAF, { ...OPEN, failed: new Set(["g"]) }),
      ).toBeNull();
    });
  });
});
