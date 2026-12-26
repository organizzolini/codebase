import { describe, expect, it } from "vitest";

import { toEventFilterInput } from "../../../../../../../../../calendar-frame/events-api.utilities";

import {
  applyEvents,
  applyPages,
  dropEmptyPlaces,
  emptyStore,
  findMissing,
  mergePages,
  pruneOpenIds,
  toGroupLevelsQuery,
} from "./calendar-group-store.utilities";

import type { SortLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../../../calendar-frame/events-api.types";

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
        page: { count: 2, page: 1, size: 1, total: 2 },
      };
      const second = {
        ...EVENTS,
        page: { count: 2, page: 2, size: 1, total: 2 },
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
      ).toStrictEqual({
        events: ["/0:b"],
        parents: ["/0:a", "/0:new"],
      });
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
        page: { count: 2, page: 1, size: 1, total: 2 },
        parent: "",
      };
      const second: GroupPageRead = {
        nodes: [node("/0:b", false)],
        page: { count: 2, page: 2, size: 1, total: 2 },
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

  describe(mergePages, () => {
    it("keeps the levels read when an older page or a first page lands again", () => {
      const second: GroupPageRead = {
        nodes: [node("/0:b", false)],
        page: { count: 2, page: 2, size: 1, total: 2 },
        parent: "",
      };
      const first: GroupPageRead = {
        nodes: [node("/0:a", false)],
        page: { count: 2, page: 1, size: 1, total: 2 },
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
      ).toStrictEqual({
        events: ["/0:a/1:x"],
        parents: ["/0:a"],
      });
    });
  });

  describe(toGroupLevelsQuery, () => {
    const base = {
      days: ["2026-03-01", "2026-03-31"] as const,
      extras: { columns: ["group"] },
      grouping: [["year"]],
      pageSize: 50,
      select: { columns: ["name"] },
      sort: undefined,
    };

    it("reads what it is given, the top page by default", () => {
      expect(toGroupLevelsQuery(base)).toStrictEqual({
        days: ["2026-03-01", "2026-03-31"],
        extras: { columns: ["group"] },
        filter: toEventFilterInput(undefined),
        grouping: [["year"]],
        page: 1,
        pageSize: 50,
        select: { columns: ["name"] },
        sort: undefined,
      });
    });

    it("reads the page of the top level it is asked for", () => {
      expect(toGroupLevelsQuery({ ...base, page: 2 }).page).toBe(2);
    });

    it("reads the sort as given, and none for an empty one", () => {
      const sort: SortLevelInput[] = [
        { field: "event-subtype", order: "DESCENDING" },
      ];

      expect(toGroupLevelsQuery({ ...base, sort }).sort).toStrictEqual(sort);
      expect(toGroupLevelsQuery({ ...base, sort: [] }).sort).toBeUndefined();
    });
  });

  describe("a group open in places that read their own events", () => {
    const store = mergePages(emptyStore("k"), [
      level("", [node("/0:a", true), node("/0:b", false)]),
    ]);

    it("asks for its level once, and for its events in each place", () => {
      expect(
        findMissing(store, [
          "2026-03/0:a",
          "2026-04/0:a",
          "2026-03/0:b",
          "2026-04/0:b",
        ]),
      ).toStrictEqual({
        events: ["2026-03/0:b", "2026-04/0:b"],
        parents: ["/0:a"],
      });
    });

    it("asks for its events only where it has some that no wider bar draws", () => {
      const spans = [
        { first: "2026-01-01", last: "2026-12-31" },
        { first: "2026-01-01", last: "2026-06-30" },
        { first: "2026-01-01", last: "2026-03-31" },
      ];
      const counted = mergePages(emptyStore("k"), [
        level("", [
          {
            ...node("/0:b", false),
            periodCounts: [
              { count: 2, period: "2026-03" },
              { count: 3, period: "2026-04" },
            ],
            // One through the year, and another through the half.
            spanCounts: [1, 2, 2],
          },
        ]),
      ]);

      expect(
        dropEmptyPlaces(
          counted,
          [
            "y2026-01-01/0:b",
            "h2026-01-01/0:b",
            "q2026-01-01/0:b",
            "2026-03/0:b",
            "2026-04/0:b",
            "2026-05/0:b",
            "2026-03/0:unread",
            "/0:b",
          ],
          spans,
        ),
      ).toStrictEqual([
        "y2026-01-01/0:b",
        "h2026-01-01/0:b",
        "2026-04/0:b",
        "/0:b",
      ]);
    });

    it("keeps every place of a query that counts no spans", () => {
      expect(dropEmptyPlaces(emptyStore("k"), ["2026-03/0:b"])).toStrictEqual([
        "2026-03/0:b",
      ]);
    });

    it("drops it in every place once its level lacks it", () => {
      expect(
        pruneOpenIds(new Set(["2026-03/0:b", "2026-03/0:gone"]), store.levels),
      ).toStrictEqual(["2026-03/0:b"]);
    });
  });
});
