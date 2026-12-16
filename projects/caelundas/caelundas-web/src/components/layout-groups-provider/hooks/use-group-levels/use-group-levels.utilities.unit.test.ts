import { afterEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import {
  toEventFilterInput,
  toEventGroupingInput,
} from "../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.utilities";

import {
  applyEvents,
  applyPages,
  countGroupLevels,
  emptyStore,
  expandDepth,
  findGroupPages,
  findMissing,
  listLoadedGroups,
  mergePages,
  readOpened,
  toError,
  toGroupLevelsQuery,
  toLoadedGroups,
  toPages,
  toParents,
} from "./use-group-levels.utilities";

import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
} from "../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";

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

const PAGE_INFO = { count: 1, limit: 100, page: 1 };
const BARE = { columnCounts: null, dayCounts: null, eventPage: null };

describe("use-group-levels utilities", () => {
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

  describe(expandDepth, () => {
    it("counts the levels beneath the parent, and one more", () => {
      expect(expandDepth(3, "")).toBe(4);
      expect(expandDepth(3, "/0:a")).toBe(3);
      expect(expandDepth(3, "/0:a/1:x")).toBe(2);
      expect(expandDepth(3, "/0:a/1:x/2:y")).toBe(1);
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
        disabled: false,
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

    it("is disabled without a grouping", () => {
      expect(toGroupLevelsQuery({ ...base, grouping: [] }).disabled).toBe(true);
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

  describe(findGroupPages, () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("lists every page the answer holds, the levels a depth opened after the ones asked for", async () => {
      expect.hasAssertions();

      const leaf = {
        ...BARE,
        childPage: null,
        count: 1,
        eventPage: { nodes: [], pageInfo: PAGE_INFO, totalCount: 0 },
        hasChildren: false,
        id: "/0:a/1:x",
        key: "x",
        label: "X",
        level: 1,
        values: [{ metric: "count", previous: null, value: 1 }],
      };
      const stub = stubFetch(
        Response.json({
          data: {
            eventGroupPages: [
              {
                nodes: [
                  {
                    ...BARE,
                    childPage: {
                      nodes: [leaf],
                      pageInfo: PAGE_INFO,
                      parent: "/0:a",
                      totalCount: 1,
                    },
                    count: 1,
                    hasChildren: true,
                    id: "/0:a",
                    key: "a",
                    label: "A",
                    level: 0,
                  },
                ],
                pageInfo: PAGE_INFO,
                parent: null,
                totalCount: 1,
              },
            ],
          },
        }),
      );

      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(
        { days: ["2026-03-01", "2026-03-31"] },
        { depth: 2, page: { limit: 100, page: 1 }, parents: [] },
      );
      const [, init] = stub.mock.calls[0] ?? [];

      expect(pages.map((read) => read.parent)).toStrictEqual(["", "/0:a"]);
      expect(pages[0]?.nodes[0]).toMatchObject({ events: null, id: "/0:a" });
      expect(pages[1]?.nodes[0]).toMatchObject({
        events: { page: { total: 0 } },
        values: [{ metric: "count", previous: null, value: 1 }],
      });
      expect(pages[1]?.nodes[0]).not.toHaveProperty("columnCounts");
      expect(JSON.stringify(init)).toContain(String.raw`\"depth\":2`);
    });
  });
});
