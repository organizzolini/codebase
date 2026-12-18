import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  dateFilter,
  insertCalendarEvent,
  MARCH_FILTER,
  refreshTagViews,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
} from "../../../testing/events-application";

import type { EventsApplication } from "../../../testing/events-application";
import type { Tag } from "@codebase/caelundas-db";

/** One group of a page, as the eventGroupPages query answers it. */
interface NodeAnswer {
  childPage: null | PageAnswer;
  columnCounts: null | number[];
  count: number;
  dayCounts: null | { count: number; day: string }[];
  eventPage: null | {
    nodes: { name: string }[];
    pageInfo: PageInfoAnswer;
    totalCount: number;
  };
  hasChildren: boolean;
  id: string;
  key: null | string;
  level: number;
}

/** One page of groups, as the eventGroupPages query answers it. */
interface PageAnswer {
  nodes: NodeAnswer[];
  pageInfo: PageInfoAnswer;
  parent: null | string;
  totalCount: number;
}

/** The page counts of a page. */
interface PageInfoAnswer {
  count: number;
  limit: number;
  page: number;
}

const NODE = `
  id key level count hasChildren
  columnCounts dayCounts { day count }
  eventPage { totalCount pageInfo { count limit page } nodes { name } }
`;
const DAYS = { levels: [{ field: "month" }, { field: "day" }] };
const THREE_LEVELS = {
  levels: [{ field: "year" }, { field: "month" }, { field: "day" }],
};
const MONTH_TURN = "Month Turn";
const NEWEST_FIRST = [
  { metric: "start", sortDirection: "DESC", sortKey: "METRIC" },
];

/**
 * Sends the eventGroupPages query over HTTP to the group-pages module on a
 * Postgres built by the real migration, reading one level of the group tree
 * at a time from a seeded fixture.
 */
describe("group pages end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;

  /** The pages the query answers under the variables, three levels of childPage deep. */
  async function read(
    variables: Record<string, unknown>,
  ): Promise<PageAnswer[]> {
    const body = await application.query(
      `query GroupPages(
        $filter: EventFilterGroupInput
        $grouping: EventGroupingInput
        $sort: [EventSortLevelInput!]
        $select: EventSelectionInput
        $parents: [ID!]
        $depth: Int
        $page: EventPageInput
        $extras: EventGroupExtrasInput
      ) {
        eventGroupPages(
          filter: $filter, grouping: $grouping, sort: $sort, select: $select
          parents: $parents, depth: $depth, page: $page, extras: $extras
        ) {
          parent totalCount pageInfo { count limit page }
          nodes {
            ${NODE}
            childPage {
              parent totalCount pageInfo { count limit page }
              nodes {
                ${NODE}
                childPage {
                  parent totalCount pageInfo { count limit page }
                  nodes { ${NODE} childPage { totalCount } }
                }
              }
            }
          }
        }
      }`,
      { filter: MARCH_FILTER, grouping: DAYS, ...variables },
    );

    expect(body.errors).toBeUndefined();

    return ((body.data ?? {}) as { eventGroupPages: PageAnswer[] })
      .eventGroupPages;
  }

  /** The first node of a page, which a test knows is there. */
  function first(page: PageAnswer | undefined): NodeAnswer {
    const node = page?.nodes.at(0);

    if (node === undefined) {
      throw new Error("The page holds no group");
    }

    return node;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    base = await seedEvents(application.database);
    // The filter tags put Moon Conjunct Mars under Planet / Moon.
    await seedFilterTags(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("answers the top level as closed groups, with no nested groups or events", async () => {
    expect.hasAssertions();

    const pages = await read({});

    expect(pages).toHaveLength(1);
    expect(pages[0]?.parent).toBeNull();
    expect(pages[0]?.totalCount).toBe(1);

    const month = first(pages[0]);

    expect(month.level).toBe(0);
    expect(month.count).toBe(4);
    expect(month.hasChildren).toBe(true);
    expect(month.childPage).toBeNull();
    expect(month.eventPage).toBeNull();
    expect(month.columnCounts).toBeNull();
    expect(month.dayCounts).toBeNull();
  });

  it("rejects a query for a group's nested children, which its child page replaced", async () => {
    expect.hasAssertions();

    const body = await application.query(
      "{ eventGroupPages { nodes { children { id } } } }",
    );

    expect(body.errors?.[0]?.message).toMatch(/Cannot query field "children"/u);
  });

  it("answers one parent's children as the page of that parent", async () => {
    expect.hasAssertions();

    const [top] = await read({});
    const parent = first(top).id;
    const pages = await read({ parents: [parent] });

    expect(pages).toHaveLength(1);
    expect(pages[0]?.parent).toBe(parent);
    expect(pages[0]?.nodes.map((node) => node.level)).toStrictEqual([1, 1, 1]);
    expect(pages[0]?.nodes.every((node) => node.hasChildren)).toBe(false);
    expect(pages[0]?.nodes.every((node) => node.childPage === null)).toBe(true);
    expect(pages[0]?.nodes.every((node) => node.eventPage === null)).toBe(true);
    expect(pages[0]?.totalCount).toBe(pages[0]?.nodes.length);
  });

  it("answers one page for each parent, in the order given, and none for an unknown one", async () => {
    expect.hasAssertions();

    const [top] = await read({ grouping: { levels: [{ field: "day" }] } });
    const [one, two] = (top?.nodes ?? []).map((node) => node.id);
    const pages = await read({
      grouping: { levels: [{ field: "day" }, { field: "hour" }] },
      parents: [two, one, "no-such-group"],
    });

    expect(pages.map((page) => page.parent)).toStrictEqual([
      two,
      one,
      "no-such-group",
    ]);
    expect(pages.map((page) => page.totalCount)).toStrictEqual([1, 1, 0]);
    expect(pages[2]?.nodes).toStrictEqual([]);
  });

  it("opens every level down to each last group's first page of events when the depth reaches them", async () => {
    expect.hasAssertions();

    const [top] = await read({
      depth: 4,
      grouping: THREE_LEVELS,
      page: { limit: 1 },
      select: { columns: ["name"] },
      sort: NEWEST_FIRST,
    });
    const year = first(top);
    const month = first(year.childPage ?? undefined);
    const day = first(month.childPage ?? undefined);

    expect(year.eventPage).toBeNull();
    expect(year.childPage?.parent).toBe(year.id);
    expect(month.childPage?.parent).toBe(month.id);
    expect([year.level, month.level, day.level]).toStrictEqual([0, 1, 2]);
    // The newest day holds two events, and a page of one shows the newest.
    expect(day.count).toBe(2);
    expect(day.hasChildren).toBe(false);
    expect(day.childPage).toBeNull();
    expect(day.eventPage?.totalCount).toBe(2);
    expect(day.eventPage?.pageInfo).toStrictEqual({
      count: 2,
      limit: 1,
      page: 1,
    });
    expect(day.eventPage?.nodes).toHaveLength(1);
  });

  it("keeps a group closed once the depth stops, however deep its tree goes", async () => {
    expect.hasAssertions();

    const [shallow] = await read({ depth: 2, grouping: THREE_LEVELS });
    const month = first(first(shallow).childPage ?? undefined);

    expect(month.hasChildren).toBe(true);
    expect(month.childPage).toBeNull();
    expect(month.eventPage).toBeNull();

    // A depth of 3 reaches the days but not their events.
    const [top] = await read({ depth: 3, grouping: THREE_LEVELS });
    const day = first(
      first(first(top).childPage ?? undefined).childPage ?? undefined,
    );

    expect(day.hasChildren).toBe(false);
    expect(day.eventPage).toBeNull();
  });

  it("counts each level's groups in totalCount and its pages in pageInfo", async () => {
    expect.hasAssertions();

    const [top] = await read({ depth: 2, grouping: DAYS, page: { limit: 2 } });
    const days = first(top).childPage;

    expect(top?.totalCount).toBe(1);
    // Mars Retrograde starts on the 4th in its zone, and two events share the 20th.
    expect(days?.totalCount).toBe(3);
    expect(days?.pageInfo).toStrictEqual({ count: 2, limit: 2, page: 1 });
    expect(days?.nodes).toHaveLength(2);

    const [last] = await read({
      grouping: DAYS,
      page: { limit: 2, page: 2 },
      parents: [first(top).id],
    });

    expect(last?.pageInfo).toStrictEqual({ count: 2, limit: 2, page: 2 });
    expect(last?.nodes).toHaveLength(1);
  });

  it("counts a column's distinct values, tag roots and nested tags included", async () => {
    expect.hasAssertions();

    const planet = base["planet"]?.key ?? "";
    const mars = base["mars"]?.key ?? "";
    const [top] = await read({
      extras: { columns: ["name", "number", "start", planet, mars] },
      grouping: { levels: [{ field: "month" }] },
    });
    const [name, number, start, root, nested] = first(top).columnCounts ?? [];

    expect([name, number, start]).toStrictEqual([4, 0, 4]);
    // The root counts what lies under Planet: Mars / Retrograde and Moon.
    expect(root).toBe(2);
    // The nested tag counts only what lies under Planet / Mars.
    expect(nested).toBe(1);
  });

  it("counts the events on each day when it is asked for", async () => {
    expect.hasAssertions();

    const [top] = await read({
      extras: { days: true },
      grouping: { levels: [{ field: "month" }] },
    });

    // Mars Retrograde spans the 4th and 5th, and Equinox Watch the 20th and 21st.
    expect(first(top).dayCounts).toStrictEqual([
      { count: 1, day: "2026-03-04" },
      { count: 1, day: "2026-03-05" },
      { count: 1, day: "2026-03-10" },
      { count: 2, day: "2026-03-20" },
      { count: 1, day: "2026-03-21" },
    ]);
    expect(first(top).columnCounts).toBeNull();
  });

  it("keeps each nested During period to the days its parent holds, not the days beside it", async () => {
    expect.hasAssertions();

    // An event from April into the month after, whose days there would otherwise sit under April.
    await insertCalendarEvent(application.database, {
      end: "2026-05-02T13:00:00.000Z",
      name: MONTH_TURN,
      start: "2026-04-29T13:00:00.000Z",
      tags: [],
    });
    await refreshTagViews(application.database);

    const [top] = await read({
      depth: 2,
      filter: dateFilter("2026-04-01", "2026-05-31"),
      grouping: {
        levels: [{ field: "during-month" }, { field: "during-day" }],
      },
    });
    const [april, after] = top?.nodes ?? [];

    expect(april?.key).toBe("during_month_2026_04");
    expect(april?.childPage?.nodes.map(({ key }) => key)).toStrictEqual([
      "during_day_2026_04_29",
      "during_day_2026_04_30",
    ]);
    expect(after?.key).toBe("during_month_2026_05");
    expect(after?.childPage?.nodes.map(({ key }) => key)).toStrictEqual([
      "during_day_2026_05_01",
      "during_day_2026_05_02",
    ]);
  });

  it("rejects a depth below one and a query with no date filter", async () => {
    expect.hasAssertions();

    const query = `query($filter: EventFilterGroupInput, $depth: Int) {
      eventGroupPages(filter: $filter, depth: $depth) { parent }
    }`;
    const noDepth = await application.query(query, {
      depth: 0,
      filter: MARCH_FILTER,
    });
    const noFilter = await application.query(query, { depth: 1 });

    expect(noDepth.errors?.at(0)?.message).toMatch(/depth/u);
    expect(noFilter.errors?.at(0)?.message).toMatch(/date filter/u);
  });
});
