import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { Tag } from "@codebase/caelundas-db";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  MARCH_FILTER,
  seedEvents,
  startEventsApplication,
} from "../../../../../testing/events-application";

import type { EventsApplication } from "../../../../../testing/events-application";

/** One group of a page the eventGroupPages query returns. */
interface GroupNode {
  childPage: null | { nodes: GroupNode[] };
  count: number;
  id: string;
  key: null | string;
  label: string;
}

/** One sort level variable, as a client writes it. */
interface SortVariable {
  metric?: string;
  sortDirection?: "ASC" | "DESC";
  sortKey: string;
  tag?: string;
}

const EQUINOX_WATCH = "Equinox Watch";
const MARS_RETROGRADE = "Mars Retrograde";
const MOON_CONJUNCT_MARS = "Moon Conjunct Mars";
const SUN_ENTERS_ARIES = "Sun Enters Aries";

/**
 * Sends the events and eventGroupPages queries with a sort over HTTP to the
 * events module on a Postgres built by the real migration, reading the order
 * of a seeded fixture's events and groups.
 */
describe("events sorting end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;

  /** The names of the events, in the order the query returns them. */
  async function order(sort: null | SortVariable[]): Promise<string[]> {
    const body = await application.query(
      `query Events($filter: EventFilterGroupInput!, $sort: [EventSortLevelInput!]) {
        events(filter: $filter, sort: $sort) { name }
      }`,
      { filter: MARCH_FILTER, sort },
    );

    expect(body.errors).toBeUndefined();

    const { events } = (body.data ?? {}) as { events: { name: string }[] };

    return events.map(({ name }) => name);
  }

  /** The top two levels of groups by the fields, in the order the query returns them. */
  async function groups(
    fields: string[],
    sort: null | SortVariable[],
  ): Promise<GroupNode[]> {
    const body = await application.query(
      `query Groups(
        $filter: EventFilterGroupInput!
        $grouping: EventGroupingInput
        $sort: [EventSortLevelInput!]
      ) {
        eventGroupPages(
          filter: $filter, grouping: $grouping, sort: $sort, depth: 2
        ) {
          nodes {
            id key label count
            childPage { nodes { id key label count } }
          }
        }
      }`,
      {
        filter: MARCH_FILTER,
        grouping: { levels: fields.map((field) => ({ field })) },
        sort,
      },
    );

    expect(body.errors).toBeUndefined();

    const { eventGroupPages } = (body.data ?? {}) as {
      eventGroupPages: { nodes: GroupNode[] }[];
    };

    return eventGroupPages.flatMap(({ nodes }) => nodes);
  }

  /** The keys of a list of groups. */
  function keysOf(nodes: readonly GroupNode[]): (null | string)[] {
    return nodes.map(({ key }) => key);
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    base = await seedEvents(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  describe("events", () => {
    it("keeps the earliest first without a sort", async () => {
      expect.hasAssertions();

      await expect(order(null)).resolves.toStrictEqual([
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
        EQUINOX_WATCH,
      ]);
    });

    it("orders by name, ascending and descending", async () => {
      expect.hasAssertions();

      await expect(
        order([{ metric: "name", sortKey: "METRIC" }]),
      ).resolves.toStrictEqual([
        EQUINOX_WATCH,
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
      ]);
      await expect(
        order([{ metric: "name", sortDirection: "DESC", sortKey: "METRIC" }]),
      ).resolves.toStrictEqual([
        SUN_ENTERS_ARIES,
        MOON_CONJUNCT_MARS,
        MARS_RETROGRADE,
        EQUINOX_WATCH,
      ]);
    });

    it("orders by start descending", async () => {
      expect.hasAssertions();

      await expect(
        order([{ metric: "start", sortDirection: "DESC", sortKey: "METRIC" }]),
      ).resolves.toStrictEqual([
        EQUINOX_WATCH,
        SUN_ENTERS_ARIES,
        MOON_CONJUNCT_MARS,
        MARS_RETROGRADE,
      ]);
    });

    it("breaks ties with the next level, then by the earliest", async () => {
      expect.hasAssertions();

      // Equinox lasts 120 minutes and Mars 90; the other two last none.
      await expect(
        order([
          { metric: "duration", sortDirection: "DESC", sortKey: "METRIC" },
        ]),
      ).resolves.toStrictEqual([
        EQUINOX_WATCH,
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
      ]);
      await expect(
        order([
          { metric: "duration", sortDirection: "DESC", sortKey: "METRIC" },
          { metric: "name", sortDirection: "DESC", sortKey: "METRIC" },
        ]),
      ).resolves.toStrictEqual([
        EQUINOX_WATCH,
        MARS_RETROGRADE,
        SUN_ENTERS_ARIES,
        MOON_CONJUNCT_MARS,
      ]);
    });

    it("orders by the place of the tag an event carries, the rest last", async () => {
      expect.hasAssertions();

      const tag = `tag:${base["planet"]?.key ?? ""}`;

      await expect(order([{ sortKey: "TAG", tag }])).resolves.toStrictEqual([
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
        EQUINOX_WATCH,
      ]);
      await expect(
        order([{ sortDirection: "DESC", sortKey: "TAG", tag }]),
      ).resolves.toStrictEqual([
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
        EQUINOX_WATCH,
        MARS_RETROGRADE,
      ]);
    });

    it("orders by tag:aspect as before", async () => {
      expect.hasAssertions();

      await expect(
        order([{ sortKey: "TAG", tag: "tag:aspect" }]),
      ).resolves.toStrictEqual([
        MOON_CONJUNCT_MARS,
        MARS_RETROGRADE,
        SUN_ENTERS_ARIES,
        EQUINOX_WATCH,
      ]);
      await expect(
        order([{ sortDirection: "DESC", sortKey: "TAG", tag: "tag:aspect" }]),
      ).resolves.toStrictEqual([
        MARS_RETROGRADE,
        SUN_ENTERS_ARIES,
        EQUINOX_WATCH,
        MOON_CONJUNCT_MARS,
      ]);
    });

    it("rejects a key the enum lacks", async () => {
      expect.hasAssertions();

      const body = await application.query(
        `query Events($filter: EventFilterGroupInput!, $sort: [EventSortLevelInput!]) {
          events(filter: $filter, sort: $sort) { name }
        }`,
        { filter: MARCH_FILTER, sort: [{ sortKey: "SHADE" }] },
      );

      expect(body.errors?.at(0)?.message).toContain("SortKey");
    });
  });

  describe("event groups", () => {
    it("lists the groups in their own order without a sort", async () => {
      expect.hasAssertions();

      await expect(groups(["day"], null)).resolves.toMatchObject([
        { count: 1, key: "day_2026_03_04" },
        { count: 1, key: "day_2026_03_10" },
        { count: 2, key: "day_2026_03_20" },
      ]);
    });

    it("orders groups by count, then by their own key for ties", async () => {
      expect.hasAssertions();

      expect(
        keysOf(
          await groups(
            ["day"],
            [{ metric: "count", sortDirection: "DESC", sortKey: "METRIC" }],
          ),
        ),
      ).toStrictEqual(["day_2026_03_20", "day_2026_03_04", "day_2026_03_10"]);
      expect(
        keysOf(await groups(["day"], [{ metric: "count", sortKey: "METRIC" }])),
      ).toStrictEqual(["day_2026_03_04", "day_2026_03_10", "day_2026_03_20"]);
    });

    it("orders groups by their own key", async () => {
      expect.hasAssertions();

      expect(
        keysOf(
          await groups(["day"], [{ sortDirection: "DESC", sortKey: "TAG" }]),
        ),
      ).toStrictEqual(["day_2026_03_20", "day_2026_03_10", "day_2026_03_04"]);
      // By the heading the web shows ("Wednesday, March 4, 2026"), not the raw key.
      expect(
        keysOf(
          await groups(
            ["day"],
            [{ metric: "name", sortDirection: "DESC", sortKey: "METRIC" }],
          ),
        ),
      ).toStrictEqual(["day_2026_03_04", "day_2026_03_10", "day_2026_03_20"]);
    });

    it("orders groups by when their events start and last", async () => {
      expect.hasAssertions();

      expect(
        keysOf(
          await groups(
            ["day"],
            [{ metric: "start", sortDirection: "DESC", sortKey: "METRIC" }],
          ),
        ),
      ).toStrictEqual(["day_2026_03_20", "day_2026_03_10", "day_2026_03_04"]);
      expect(
        keysOf(
          await groups(
            ["day"],
            [{ metric: "duration", sortDirection: "DESC", sortKey: "METRIC" }],
          ),
        ),
      ).toStrictEqual(["day_2026_03_20", "day_2026_03_04", "day_2026_03_10"]);
    });

    it("orders every level of the tree, each group by the events it holds", async () => {
      expect.hasAssertions();

      const [month] = await groups(
        ["month", "day"],
        [{ metric: "count", sortDirection: "DESC", sortKey: "METRIC" }],
      );

      expect(month).toMatchObject({ count: 4, key: "month_2026_03" });
      expect(keysOf(month?.childPage?.nodes ?? [])).toStrictEqual([
        "day_2026_03_20",
        "day_2026_03_04",
        "day_2026_03_10",
      ]);
      expect(month?.childPage?.nodes[0]?.id).toBe(
        "/0:month_2026_03/1:day_2026_03_20",
      );
    });

    it("returns no groups for no grouping", async () => {
      expect.hasAssertions();

      await expect(groups([], null)).resolves.toStrictEqual([]);
    });
  });

  describe("a tag the isSortable flag keeps out", () => {
    it("rejects a sort by it, in both queries", async () => {
      expect.hasAssertions();

      await application.database
        .repository(Tag)
        .update({ id: base["mars"]?.id ?? "" }, { isSortable: false });

      const body = await application.query(
        `query Events($filter: EventFilterGroupInput!, $sort: [EventSortLevelInput!]) {
          events(filter: $filter, sort: $sort) { name }
          eventGroupPages(filter: $filter, sort: $sort) { totalCount }
        }`,
        {
          filter: MARCH_FILTER,
          sort: [{ sortKey: "TAG", tag: base["mars"]?.key }],
        },
      );

      expect(body.errors?.at(0)?.message).toContain("isSortable");
    });
  });
});
