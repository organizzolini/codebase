import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  MARCH_FILTER,
  seedEvents,
  startEventsApplication,
} from "../../../../../testing/events-application";

import type { EventsApplication } from "../../../../../testing/events-application";

/** The page the eventPage query answers, as the tests read it. */
interface PageAnswer {
  nodes: { name: string }[];
  pageInfo: { count: number; limit: number; page: number };
  totalCount: number;
}

/**
 * Sends the eventPage query over HTTP to the events module on a Postgres
 * built by the real migration, reading that a page counts top-level rows and
 * follows the sort.
 */
describe("events pagination end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;

  /** One page of the seeded events under the variables. */
  async function read(variables: Record<string, unknown>): Promise<PageAnswer> {
    const body = await application.query(
      `query EventPage(
        $filter: EventFilterGroupInput!
        $grouping: EventGroupingInput
        $sort: [EventSortLevelInput!]
        $page: EventPageInput
        $parent: ID
      ) {
        eventPage(filter: $filter, grouping: $grouping, sort: $sort, page: $page, parent: $parent) {
          totalCount
          pageInfo { count limit page }
          nodes { name }
        }
      }`,
      { filter: MARCH_FILTER, ...variables },
    );

    expect(body.errors).toBeUndefined();

    return ((body.data ?? {}) as { eventPage: PageAnswer }).eventPage;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    await seedEvents(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("pages the events one by one when ungrouped", async () => {
    expect.hasAssertions();

    const page = await read({ page: { limit: 3, page: 2 } });

    expect(page.totalCount).toBe(4);
    expect(page.pageInfo).toStrictEqual({ count: 2, limit: 3, page: 2 });
    expect(page.nodes.map((event) => event.name)).toStrictEqual([
      "Equinox Watch",
    ]);
  });

  it("pages the groups, and lets the sort decide which fall on a page", async () => {
    expect.hasAssertions();

    const grouping = { levels: [{ field: "day" }] };
    const sort = [
      { metric: "start", sortDirection: "DESC", sortKey: "METRIC" },
    ];
    const first = await read({ grouping, page: { limit: 2, page: 1 }, sort });
    const second = await read({
      grouping,
      page: { limit: 2, page: 2 },
      sort,
    });

    expect(first.totalCount).toBe(3);
    expect(first.nodes.map((event) => event.name)).toStrictEqual([
      "Equinox Watch",
      "Sun Enters Aries",
      "Moon Conjunct Mars",
    ]);
    expect(second.nodes.map((event) => event.name)).toStrictEqual([
      "Mars Retrograde",
    ]);
  });

  it("pages the events of one last-level group when a parent names it", async () => {
    expect.hasAssertions();

    const variables = {
      grouping: { levels: [{ field: "day" }] },
      parent: "/0:day_2026_03_20",
      sort: [{ metric: "start", sortDirection: "DESC", sortKey: "METRIC" }],
    };
    const first = await read({ ...variables, page: { limit: 1, page: 1 } });
    const second = await read({ ...variables, page: { limit: 1, page: 2 } });

    expect(first.totalCount).toBe(2);
    expect(first.nodes.map((event) => event.name)).toStrictEqual([
      "Equinox Watch",
    ]);
    expect(second).toMatchObject({
      pageInfo: { count: 2, limit: 1, page: 2 },
      totalCount: 2,
    });
    expect(second.nodes.map((event) => event.name)).toStrictEqual([
      "Sun Enters Aries",
    ]);
  });

  it("returns no events for a parent the grouping lacks", async () => {
    expect.hasAssertions();

    const page = await read({
      grouping: { levels: [{ field: "day" }] },
      page: { limit: 10, page: 1 },
      parent: "/0:day_1999_01_01",
    });

    expect(page.nodes).toStrictEqual([]);
    expect(page.totalCount).toBe(0);
  });

  it("rejects a query for the groups the page no longer answers", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query EventPage($filter: EventFilterGroupInput!) {
        eventPage(filter: $filter) { groups { key } }
      }`,
      { filter: MARCH_FILTER },
    );

    expect(body.errors?.[0]?.message).toMatch(/Cannot query field "groups"/u);
  });

  it("rejects a page out of range", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query EventPage($filter: EventFilterGroupInput!, $page: EventPageInput) {
        eventPage(filter: $filter, page: $page) { totalCount }
      }`,
      { filter: MARCH_FILTER, page: { limit: 10, page: 0 } },
    );

    expect(body.errors?.[0]?.message).toMatch(/page starts at 1/u);
  });
});
