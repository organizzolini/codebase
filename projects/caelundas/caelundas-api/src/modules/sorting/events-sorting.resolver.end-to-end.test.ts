import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  seedEvents,
  startEventsApplication,
} from "../../../testing/events-application";

import type { EventsApplication } from "../../../testing/events-application";
import type { Tag } from "@codebase/caelundas-db";

/** One group of the tree the eventGroups query returns. */
interface GroupNode {
  children: GroupNode[];
  count: number;
  id: string;
  key: null | string;
  label: string;
}

/** One sort level variable, as a client writes it. */
interface SortVariable {
  direction?: "asc" | "desc";
  key: string;
  tag?: string;
}

const EQUINOX_WATCH = "Equinox Watch";
const MARS_RETROGRADE = "Mars Retrograde";
const MOON_CONJUNCT_MARS = "Moon Conjunct Mars";
const SUN_ENTERS_ARIES = "Sun Enters Aries";
const PERIOD = {
  end: "2026-04-01T00:00:00.000Z",
  start: "2026-03-01T00:00:00.000Z",
};

/**
 * Sends the events and eventGroups queries with a sort over HTTP to the
 * events module on a Postgres built by the real migration, reading the order
 * of a seeded fixture's events and groups.
 */
describe("events sorting end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;

  /** The names of the events, in the order the query returns them. */
  async function order(sort: null | SortVariable[]): Promise<string[]> {
    const body = await application.query(
      `query Events($period: PeriodInput!, $sort: [EventSortLevelInput!]) {
        events(period: $period, sort: $sort) { name }
      }`,
      { period: PERIOD, sort },
    );

    expect(body.errors).toBeUndefined();

    const { events } = (body.data ?? {}) as { events: { name: string }[] };

    return events.map(({ name }) => name);
  }

  /** The group tree by the fields, in the order the query returns it. */
  async function groups(
    fields: string[],
    sort: null | SortVariable[],
  ): Promise<GroupNode[]> {
    const body = await application.query(
      `query Groups(
        $period: PeriodInput!
        $grouping: EventGroupingInput
        $sort: [EventSortLevelInput!]
      ) {
        eventGroups(period: $period, grouping: $grouping, sort: $sort) {
          id key label count
          children { id key label count children { id } }
        }
      }`,
      {
        grouping: { levels: fields.map((field) => ({ field })) },
        period: PERIOD,
        sort,
      },
    );

    expect(body.errors).toBeUndefined();

    return ((body.data ?? {}) as { eventGroups: GroupNode[] }).eventGroups;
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

      await expect(order([{ key: "name" }])).resolves.toStrictEqual([
        EQUINOX_WATCH,
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
      ]);
      await expect(
        order([{ direction: "desc", key: "name" }]),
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
        order([{ direction: "desc", key: "start" }]),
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
        order([{ direction: "desc", key: "duration" }]),
      ).resolves.toStrictEqual([
        EQUINOX_WATCH,
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
      ]);
      await expect(
        order([
          { direction: "desc", key: "duration" },
          { direction: "desc", key: "name" },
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

      const tag = `tag:${base["planet"]?.id ?? ""}`;

      await expect(order([{ key: "tag", tag }])).resolves.toStrictEqual([
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
        EQUINOX_WATCH,
      ]);
      await expect(
        order([{ direction: "desc", key: "tag", tag }]),
      ).resolves.toStrictEqual([
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
        EQUINOX_WATCH,
        MARS_RETROGRADE,
      ]);
    });

    it("rejects an unknown key", async () => {
      expect.hasAssertions();

      const body = await application.query(
        `query Events($period: PeriodInput!, $sort: [EventSortLevelInput!]) {
          events(period: $period, sort: $sort) { name }
        }`,
        { period: PERIOD, sort: [{ key: "shade" }] },
      );

      expect(body.errors?.at(0)?.message).toContain("orders by one of");
    });
  });

  describe("event groups", () => {
    it("lists the groups in their own order without a sort", async () => {
      expect.hasAssertions();

      await expect(groups(["day"], null)).resolves.toMatchObject([
        { count: 1, key: "2026-03-04" },
        { count: 1, key: "2026-03-10" },
        { count: 2, key: "2026-03-20" },
      ]);
    });

    it("orders groups by count, then by their own key for ties", async () => {
      expect.hasAssertions();

      expect(
        keysOf(await groups(["day"], [{ direction: "desc", key: "count" }])),
      ).toStrictEqual(["2026-03-20", "2026-03-04", "2026-03-10"]);
      expect(keysOf(await groups(["day"], [{ key: "count" }]))).toStrictEqual([
        "2026-03-04",
        "2026-03-10",
        "2026-03-20",
      ]);
    });

    it("orders groups by their own key", async () => {
      expect.hasAssertions();

      expect(
        keysOf(await groups(["day"], [{ direction: "desc", key: "order" }])),
      ).toStrictEqual(["2026-03-20", "2026-03-10", "2026-03-04"]);
      // By the heading the web shows ("Wednesday, March 4, 2026"), not the raw key.
      expect(
        keysOf(await groups(["day"], [{ direction: "desc", key: "name" }])),
      ).toStrictEqual(["2026-03-04", "2026-03-10", "2026-03-20"]);
    });

    it("orders groups by when their events start and last", async () => {
      expect.hasAssertions();

      expect(
        keysOf(await groups(["day"], [{ direction: "desc", key: "first" }])),
      ).toStrictEqual(["2026-03-20", "2026-03-10", "2026-03-04"]);
      expect(
        keysOf(await groups(["day"], [{ direction: "desc", key: "duration" }])),
      ).toStrictEqual(["2026-03-20", "2026-03-04", "2026-03-10"]);
    });

    it("orders every level of the tree, each group by the events it holds", async () => {
      expect.hasAssertions();

      const [month] = await groups(
        ["month", "day"],
        [{ direction: "desc", key: "count" }],
      );

      expect(month).toMatchObject({ count: 4, key: "2026-03" });
      expect(keysOf(month?.children ?? [])).toStrictEqual([
        "2026-03-20",
        "2026-03-04",
        "2026-03-10",
      ]);
      expect(month?.children[0]?.id).toBe("/0:2026-03/1:2026-03-20");
    });

    it("returns no groups for no grouping", async () => {
      expect.hasAssertions();

      await expect(groups([], null)).resolves.toStrictEqual([]);
    });
  });

  describe("a tag the isSortable flag keeps out", () => {
    it("rejects a sort by it, in both queries", async () => {
      expect.hasAssertions();

      await application.database.dataSource.query(
        `update tags set is_sortable = false where id = $1`,
        [base["mars"]?.id],
      );

      const body = await application.query(
        `query Events($period: PeriodInput!, $sort: [EventSortLevelInput!]) {
          events(period: $period, sort: $sort) { name }
          eventGroups(period: $period, sort: $sort) { id }
        }`,
        {
          period: PERIOD,
          sort: [{ key: "tag", tag: base["mars"]?.id }],
        },
      );

      expect(body.errors?.at(0)?.message).toContain("isSortable");
    });
  });
});
