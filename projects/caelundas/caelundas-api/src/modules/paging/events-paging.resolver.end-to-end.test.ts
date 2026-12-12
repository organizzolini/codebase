import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  MARCH_FILTER,
  seedEvents,
  startEventsApplication,
} from "../../../testing/events-application";

import type { EventsApplication } from "../../../testing/events-application";

/** The page the eventPage query answers, as the tests read it. */
interface PageAnswer {
  events: { name: string }[];
  groups: { count: number; key: null | string }[];
  page: { count: number; number: number; size: number };
  total: number;
}

/**
 * Sends the eventPage query over HTTP to the events module on a Postgres
 * built by the real migration, reading that a page counts top-level rows and
 * follows the sort.
 */
describe("events paging end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;

  /** One page of the seeded events under the variables. */
  async function read(variables: Record<string, unknown>): Promise<PageAnswer> {
    const body = await application.query(
      `query EventPage(
        $filter: EventFilterGroupInput!
        $grouping: EventGroupingInput
        $sort: [EventSortLevelInput!]
        $page: EventPageInput
      ) {
        eventPage(filter: $filter, grouping: $grouping, sort: $sort, page: $page) {
          total
          page { count number size }
          groups { count key }
          events { name }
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

    const page = await read({ page: { number: 2, size: 3 } });

    expect(page.total).toBe(4);
    expect(page.page).toStrictEqual({ count: 2, number: 2, size: 3 });
    expect(page.groups).toStrictEqual([]);
    expect(page.events.map((event) => event.name)).toStrictEqual([
      "Equinox Watch",
    ]);
  });

  it("pages the groups, and lets the sort decide which fall on a page", async () => {
    expect.hasAssertions();

    const grouping = { levels: [{ field: "day" }] };
    const sort = [
      { metric: "start", sortDirection: "DESC", sortKey: "METRIC" },
    ];
    const first = await read({ grouping, page: { number: 1, size: 2 }, sort });
    const second = await read({
      grouping,
      page: { number: 2, size: 2 },
      sort,
    });

    expect(first.total).toBe(3);
    expect(first.groups.map((group) => group.key)).toStrictEqual([
      "2026-03-20",
      "2026-03-10",
    ]);
    expect(first.groups.map((group) => group.count)).toStrictEqual([2, 1]);
    expect(first.events).toHaveLength(3);
    expect(second.groups.map((group) => group.key)).toStrictEqual([
      "2026-03-04",
    ]);
    expect(second.events.map((event) => event.name)).toStrictEqual([
      "Mars Retrograde",
    ]);
  });

  it("answers the shared numbered-page fields beside the old ones", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query EventPage($filter: EventFilterGroupInput!, $page: EventPageInput) {
        eventPage(filter: $filter, page: $page) {
          totalCount
          pageInfo { count number size }
          nodes { name }
        }
      }`,
      { filter: MARCH_FILTER, page: { number: 2, size: 3 } },
    );

    expect(body.errors).toBeUndefined();
    expect(body.data).toStrictEqual({
      eventPage: {
        nodes: [{ name: "Equinox Watch" }],
        pageInfo: { count: 2, number: 2, size: 3 },
        totalCount: 4,
      },
    });
  });

  it("rejects a page out of range", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query EventPage($filter: EventFilterGroupInput!, $page: EventPageInput) {
        eventPage(filter: $filter, page: $page) { total }
      }`,
      { filter: MARCH_FILTER, page: { number: 0, size: 10 } },
    );

    expect(body.errors?.[0]?.message).toMatch(/page starts at 1/u);
  });
});
