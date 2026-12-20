import { describe, expect, it } from "vitest";

import {
  toEventFilterInput,
  toEventGroupingInput,
} from "../../../../../../../../../calendar-frame/events-api.utilities";

import {
  applyEvents,
  applyPages,
  countGroupLevels,
  emptyStore,
  findMissing,
  mergePages,
  toGroupLevelsQuery,
  toParents,
} from "./calendar-group-store.utilities";

import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { QuerySortLevel } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";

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

describe("calendar group store utilities", () => {
  describe(applyPages, () => {
    it("starts over on a store of an earlier query", () => {
      const old = applyPages(emptyStore("old"), "old", [
        level("", [node("/0:a", false)]),
      ]);
      const next = applyPages(old, "new", [level("", [node("/0:b", false)])]);

      expect(next.key).toBe("new");
      expect([...next.levels.keys()]).toStrictEqual([""]);
      expect(next.levels.get("")?.nodes.map(({ id }) => id)).toStrictEqual([
        "/0:b",
      ]);
    });
  });

  describe(applyEvents, () => {
    it("keeps a group's events beside its levels", () => {
      const store = applyEvents(emptyStore("k"), "k", {
        parent: "/0:a",
        read: EVENTS,
      });

      expect(store.events.get("/0:a")).toBe(EVENTS);
    });

    it("appends a later page and ignores one that is not later", () => {
      const first = {
        ...EVENTS,
        page: { count: 2, limit: 1, page: 1, total: 2 },
      };
      const second = {
        ...EVENTS,
        page: { count: 2, limit: 1, page: 2, total: 2 },
      };
      const kept = applyEvents(
        applyEvents(emptyStore("k"), "k", { parent: "/0:a", read: first }),
        "k",
        { parent: "/0:a", read: second },
      );

      expect(kept.events.get("/0:a")?.page.page).toBe(2);
      expect(applyEvents(kept, "k", { parent: "/0:a", read: first })).toBe(
        kept,
      );
    });
  });

  describe(findMissing, () => {
    it("asks for the children of an open group with some, the events of one without, and the level of one not yet seen", () => {
      const store = mergePages(emptyStore("k"), [
        level("", [
          node("/0:a", true),
          node("/0:b", false),
          node("/0:c", true),
        ]),
        level("/0:c", [node("/0:c/1:x", false)]),
      ]);

      expect(
        findMissing(store, ["/0:a", "/0:b", "/0:c", "/0:new"]),
      ).toStrictEqual({ events: ["/0:b"], parents: ["/0:a", "/0:new"] });
    });

    it("asks for nothing that is kept", () => {
      const store = applyEvents(
        mergePages(emptyStore("k"), [level("", [node("/0:b", false)])]),
        "k",
        { parent: "/0:b", read: EVENTS },
      );

      expect(findMissing(store, ["/0:b"])).toStrictEqual({
        events: [],
        parents: [],
      });
    });
  });

  describe(mergePages, () => {
    it("appends a later page of a level", () => {
      const first: GroupPageRead = {
        nodes: [node("/0:a", false)],
        page: { count: 2, limit: 1, page: 1, total: 2 },
        parent: "",
      };
      const second: GroupPageRead = {
        nodes: [node("/0:b", false)],
        page: { count: 2, limit: 1, page: 2, total: 2 },
        parent: "",
      };
      const both = mergePages(mergePages(emptyStore("k"), [first]), [second]);

      expect(both.levels.get("")?.nodes.map(({ id }) => id)).toStrictEqual([
        "/0:a",
        "/0:b",
      ]);
    });

    it("keeps the events a group arrived with", () => {
      const store = mergePages(emptyStore("k"), [
        level("", [node("/0:a", false, true)]),
      ]);

      expect(store.events.get("/0:a")).toBe(EVENTS);
    });
  });

  describe(toParents, () => {
    it("names none for the top level and the group otherwise", () => {
      expect(toParents("")).toStrictEqual([]);
      expect(toParents("/0:a")).toStrictEqual(["/0:a"]);
    });
  });

  describe(countGroupLevels, () => {
    it("counts the levels of a grouping, none without one", () => {
      expect(countGroupLevels(null)).toBe(0);
      expect(
        countGroupLevels({
          colorBy: { field: "month" },
          levels: [{ field: "month" }, { field: "year" }],
        }),
      ).toBe(2);
    });
  });

  describe(mergePages, () => {
    it("keeps the levels read when an older page or a first page lands again", () => {
      const second: GroupPageRead = {
        nodes: [node("/0:b", false)],
        page: { count: 2, limit: 1, page: 2, total: 2 },
        parent: "",
      };
      const first: GroupPageRead = {
        nodes: [node("/0:a", false)],
        page: { count: 2, limit: 1, page: 1, total: 2 },
        parent: "",
      };
      const store = mergePages(mergePages(emptyStore("k"), [first]), [second]);

      expect(
        mergePages(store, [first])
          .levels.get("")
          ?.nodes.map(({ id }) => id),
      ).toStrictEqual(["/0:a", "/0:b"]);
      expect(
        mergePages(store, [second])
          .levels.get("")
          ?.nodes.map(({ id }) => id),
      ).toStrictEqual(["/0:a", "/0:b"]);
    });
  });

  describe(findMissing, () => {
    it("takes an open id at the last level for a leaf, whose events are asked for at once", () => {
      expect(
        findMissing(emptyStore("k"), ["/0:a", "/0:a/1:x"], 2),
      ).toStrictEqual({ events: ["/0:a/1:x"], parents: ["/0:a"] });
    });

    it("asks for events directly for unseen shallow leaves and Other when groupableParents is given", () => {
      expect(
        findMissing(
          emptyStore("k"),
          ["/0:temporality", "/0:temporality/1:temporality_perfective", "/0:"],
          { groupableParents: ["aspect", "temporality"], levelCount: 3 },
        ),
      ).toStrictEqual({
        events: ["/0:temporality/1:temporality_perfective", "/0:"],
        parents: ["/0:temporality"],
      });
    });
  });

  describe(toGroupLevelsQuery, () => {
    const base = {
      days: ["2026-03-01", "2026-03-31"] as const,
      extras: { columns: ["group"] },
      grouping: [{ field: "year" }],
      pageSize: 50,
      select: { columns: ["name"] },
      sort: undefined,
    };

    it("reads what it is given, the top page by default", () => {
      expect(toGroupLevelsQuery(base)).toStrictEqual({
        days: ["2026-03-01", "2026-03-31"],
        extras: { columns: ["group"] },
        filter: toEventFilterInput(undefined),
        grouping: toEventGroupingInput([{ field: "year" }]),
        page: 1,
        pageSize: 50,
        select: { columns: ["name"] },
        sort: undefined,
      });
    });

    it("reads the page of the top level it is asked for", () => {
      expect(toGroupLevelsQuery({ ...base, page: 2 }).page).toBe(2);
    });

    it("leaves out a metric sort, and a sort altogether when none is left", () => {
      const sort: QuerySortLevel[] = [
        { direction: "DESC", sortKey: "METRIC" } as unknown as QuerySortLevel,
      ];

      expect(toGroupLevelsQuery({ ...base, sort }).sort).toBeUndefined();
    });
  });
});
