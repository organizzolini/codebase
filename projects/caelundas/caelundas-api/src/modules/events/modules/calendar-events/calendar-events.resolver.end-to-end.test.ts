import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { CalendarEvent, type Tag } from "@codebase/caelundas-db";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  insertCalendarEvent,
  refreshTagViews,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
  tagCalendarEvent,
} from "../../../../../testing/events-application";
import { tagRepository } from "../../../../../testing/tags/tag-repository";

import type { EventsApplication } from "../../../../../testing/events-application";

/** Full calendarEvents GraphQL answer. */
interface CalendarEventsResponse {
  eventPage: null | {
    nodes: EventAnswer[];
    pageInfo: PageInfoAnswer;
    totalCount: number;
  };
  groupPage: null | {
    nodes: GroupAnswer[];
    pageInfo: PageInfoAnswer;
    totalCount: number;
  };
  timezone: string;
  values: MetricValueAnswer[];
}

/** One event returned by eventPage or calendarEvents. */
interface EventAnswer {
  durationMinutes: null | number;
  end: null | string;
  id: string;
  name: null | string;
  start: null | string;
  tags: { id: string; name: string; path: string }[];
}

/** One group returned by calendarEvents. */
interface GroupAnswer {
  key: null | string;
  label: string;
  values: MetricValueAnswer[];
}

/** Metric value returned in GraphQL responses. */
interface MetricValueAnswer {
  metric: string;
  previous: null | number;
  value: null | number;
}

/** Page info returned in GraphQL responses. */
interface PageInfoAnswer {
  count: number;
  limit: number;
  page: number;
}

const CALENDAR_EVENTS_FIELDS = `
  timezone
  values { metric value previous }
  groupPage {
    totalCount
    pageInfo { count limit page }
    nodes {
      key
      label
      values { metric value previous }
    }
  }
  eventPage {
    totalCount
    pageInfo { count limit page }
    nodes {
      id
      name
      start
      end
      durationMinutes
      tags { id name path }
    }
  }
`;

const CALENDAR_EVENTS_QUERY = `
  query CalendarEvents(
    $filtering: [FilterItemInput!]
    $grouping: [[String!]!]
    $sorting: [SortLevelInput!]
    $selection: [SelectionItemInput!]
    $pagination: PaginationInput
  ) {
    calendarEvents(
      filtering: $filtering
      grouping: $grouping
      sorting: $sorting
      selection: $selection
      pagination: $pagination
    ) {
      ${CALENDAR_EVENTS_FIELDS}
    }
  }
`;

const MARCH_RULE = {
  field: "date",
  operator: "BETWEEN",
  values: ["2026-03-01", "2026-03-31"],
};

/**
 * End-to-end GraphQL HTTP tests for calendarEvents against a migrated Postgres.
 */
describe(
  "calendarEvents resolver end-to-end suite",
  { timeout: 60_000 },
  () => {
    let application: EventsApplication;
    let bodyPlanet: Tag;
    let bodyPlanetJupiter: Tag;
    let bodyPlanetMars: Tag;
    let bodyPlanetVenus: Tag;
    let groupOnlyRoot: Tag;
    let groupOnlyLeaf: Tag;
    let blockedTag: Tag;
    let unselectableTag: Tag;
    let unsortableTag: Tag;

    /** Executes calendarEvents and fails if any GraphQL error occurs. */
    async function read(
      variables: Record<string, unknown>,
    ): Promise<CalendarEventsResponse> {
      const body = await application.query(CALENDAR_EVENTS_QUERY, variables);

      expect(body.errors).toBeUndefined();

      return (body.data as { calendarEvents: CalendarEventsResponse })
        .calendarEvents;
    }

    beforeAll(async () => {
      application = await startEventsApplication();
      await seedEvents(application.database);
      const filterTags = await seedFilterTags(application.database);
      const tags = tagRepository(application.database.dataSource);

      bodyPlanet = await tags.save(
        tags.create({
          name: "Planet",
          parent: filterTags.body,
          slug: "planet",
        }),
      );
      bodyPlanetJupiter = await tags.save(
        tags.create({ name: "Jupiter", parent: bodyPlanet, slug: "jupiter" }),
      );
      bodyPlanetMars = await tags.save(
        tags.create({ name: "Mars", parent: bodyPlanet, slug: "mars" }),
      );
      bodyPlanetVenus = await tags.save(
        tags.create({ name: "Venus", parent: bodyPlanet, slug: "venus" }),
      );
      groupOnlyRoot = await tags.save(
        tags.create({ name: "Orbit", slug: "orbit" }),
      );
      groupOnlyLeaf = await tags.save(
        tags.create({ name: "Inner", parent: groupOnlyRoot, slug: "inner" }),
      );
      blockedTag = await tags.save(
        tags.create({ name: "Secret", slug: "secret" }),
      );
      unselectableTag = await tags.save(
        tags.create({ name: "HiddenSelect", slug: "hidden-select" }),
      );
      unsortableTag = await tags.save(
        tags.create({ name: "HiddenSort", slug: "hidden-sort" }),
      );

      const rawTags = application.database.dataSource.getRepository("Tag");

      await rawTags.update(groupOnlyRoot.id, {
        isFilterable: false,
        isGroupable: true,
      });
      await rawTags.update(groupOnlyLeaf.id, {
        isFilterable: false,
        isGroupable: true,
      });
      await rawTags.update(blockedTag.id, {
        isFilterable: false,
        isGroupable: false,
      });
      await rawTags.update(unselectableTag.id, { isSelectable: false });
      await rawTags.update(unsortableTag.id, { isSortable: false });

      await tagCalendarEvent(application.database, "Mars Retrograde", [
        bodyPlanetMars,
        groupOnlyLeaf,
      ]);
      await tagCalendarEvent(application.database, "Moon Conjunct Mars", [
        bodyPlanetMars,
      ]);
      await insertCalendarEvent(application.database, {
        end: "2026-03-15T14:00:00.000Z",
        name: "Venus Trine Jupiter",
        start: "2026-03-15T12:00:00.000Z",
        tags: [bodyPlanetVenus, groupOnlyLeaf],
        timezone: "America/New_York",
      });
      await insertCalendarEvent(application.database, {
        end: "2026-04-02T10:00:00.000Z",
        name: "April Crossing",
        start: "2026-03-31T20:00:00.000Z",
        tags: [bodyPlanetVenus],
        timezone: "America/New_York",
      });

      await refreshTagViews(application.database);
    }, DATABASE_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await application.stop();
    }, DATABASE_TIMEOUT_MILLISECONDS);

    it("returns timezone, metric values, and paged events when ungrouped", async () => {
      expect.hasAssertions();

      const metricSlugs = ["events", "duration", "first-start", "last-start"];
      const unified = await read({
        filtering: [MARCH_RULE],
        pagination: { limit: 3, page: 1 },
        selection: metricSlugs.map((metric) => ({ metric })),
      });

      expect(unified.groupPage).toBeNull();
      expect(unified.timezone).toBe("America/New_York");
      expect(unified.values).toStrictEqual([
        { metric: "events", previous: null, value: 6 },
        { metric: "duration", previous: null, value: 2610 },
        {
          metric: "first-start",
          previous: null,
          value: Date.parse("2026-03-05T03:30:00.000Z"),
        },
        {
          metric: "last-start",
          previous: null,
          value: Date.parse("2026-03-31T20:00:00.000Z"),
        },
      ]);
      expect(unified.eventPage?.totalCount).toBe(6);
      expect(unified.eventPage?.pageInfo).toStrictEqual({
        count: 2,
        limit: 3,
        page: 1,
      });
      expect(unified.eventPage?.nodes.map((event) => event.name)).toStrictEqual(
        ["Mars Retrograde", "Moon Conjunct Mars", "Venus Trine Jupiter"],
      );
    });

    it("groups by body_planet into planet groups and Other with events values and no eventPage", async () => {
      expect.hasAssertions();

      const answer = await read({
        filtering: [MARCH_RULE],
        grouping: [["body_planet"]],
        selection: [{ metric: "events" }],
        sorting: [
          { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
          { metric: "name", sortDirection: "ASC", sortKey: "METRIC" },
        ],
      });

      expect(answer.eventPage).toBeNull();
      expect(answer.values).toStrictEqual([
        { metric: "events", previous: null, value: 6 },
      ]);
      expect(answer.groupPage?.totalCount).toBe(3);
      expect(answer.groupPage?.nodes).toStrictEqual([
        {
          key: "body_planet_mars",
          label: "Body Mars",
          values: [{ metric: "events", previous: null, value: 2 }],
        },
        {
          key: null,
          label: "Other",
          values: [{ metric: "events", previous: null, value: 2 }],
        },
        {
          key: "body_planet_venus",
          label: "Venus",
          values: [{ metric: "events", previous: null, value: 2 }],
        },
      ]);
    });

    it("counts each group's events on every day of the date filter", async () => {
      expect.hasAssertions();

      const answer = await read({
        filtering: [MARCH_RULE],
        grouping: [["body_planet"]],
        selection: [{ days: true }],
      });
      const mars = answer.groupPage?.nodes.find(
        ({ key }) => key === "body_planet_mars",
      );

      // The retrograde runs past midnight UTC: two days in New York.
      expect(mars?.values).toStrictEqual([
        { metric: "day:2026-03-04", previous: null, value: 1 },
        { metric: "day:2026-03-05", previous: null, value: 1 },
        { metric: "day:2026-03-10", previous: null, value: 1 },
      ]);
    });

    it("opens tag, group-only tag, time edge and Other groups via filtering", async () => {
      expect.hasAssertions();

      const [mars, groupOnly, startMonth, endDay, duringMonth, other] =
        await Promise.all([
          read({
            filtering: [
              MARCH_RULE,
              { operator: "IS_ANY_OF", values: ["body_planet_mars"] },
            ],
            selection: [{ metric: "events" }],
          }),
          read({
            filtering: [
              MARCH_RULE,
              { operator: "IS_ANY_OF", values: ["orbit_inner"] },
            ],
            selection: [{ metric: "events" }],
          }),
          read({
            filtering: [{ operator: "IS_ANY_OF", values: ["month_2026_03"] }],
            selection: [{ metric: "events" }],
          }),
          read({
            filtering: [
              { operator: "IS_ANY_OF", values: ["end_day_2026_04_02"] },
            ],
            selection: [{ metric: "events" }],
          }),
          read({
            filtering: [
              { operator: "IS_ANY_OF", values: ["during_month_2026_04"] },
            ],
            selection: [{ metric: "events" }],
          }),
          read({
            filtering: [
              MARCH_RULE,
              {
                negated: true,
                operator: "IS_ANY_OF",
                values: ["body_planet"],
              },
            ],
            selection: [{ metric: "events" }],
          }),
        ]);

      expect(mars.eventPage?.nodes.map((event) => event.name)).toStrictEqual([
        "Mars Retrograde",
        "Moon Conjunct Mars",
      ]);
      expect(mars.values).toStrictEqual([
        { metric: "events", previous: null, value: 2 },
      ]);

      expect(
        groupOnly.eventPage?.nodes.map((event) => event.name),
      ).toStrictEqual(["Mars Retrograde", "Venus Trine Jupiter"]);

      expect(startMonth.eventPage?.totalCount).toBe(6);

      expect(endDay.eventPage?.nodes.map((event) => event.name)).toStrictEqual([
        "April Crossing",
      ]);

      expect(
        duringMonth.eventPage?.nodes.map((event) => event.name),
      ).toStrictEqual(["April Crossing"]);

      expect(other.eventPage?.nodes.map((event) => event.name)).toStrictEqual([
        "Sun Enters Aries",
        "Equinox Watch",
      ]);
      expect(other.values).toStrictEqual([
        { metric: "events", previous: null, value: 2 },
      ]);
    });

    it("reads one is_any_of rule as a flat union and two rules as an intersection", async () => {
      expect.hasAssertions();

      const [union, intersection] = await Promise.all([
        read({
          filtering: [
            {
              operator: "IS_ANY_OF",
              values: ["sign_transit", "sign_zodiac_aries"],
            },
          ],
          selection: [{ metric: "events" }],
        }),
        read({
          filtering: [
            { operator: "IS_ANY_OF", values: ["sign_transit"] },
            { operator: "IS_ANY_OF", values: ["sign_zodiac_aries"] },
          ],
          selection: [{ metric: "events" }],
        }),
      ]);

      expect(union.eventPage?.nodes.map((event) => event.name)).toStrictEqual([
        "Mars Retrograde",
        "Sun Enters Aries",
        "Equinox Watch",
      ]);
      expect(
        intersection.eventPage?.nodes.map((event) => event.name),
      ).toStrictEqual(["Sun Enters Aries"]);
    });

    it("rejects the removed HAS_ANY_OF operator as an invalid enum value", async () => {
      expect.hasAssertions();

      const body = await application.query(CALENDAR_EVENTS_QUERY, {
        filtering: [{ operator: "HAS_ANY_OF", values: ["body_planet_mars"] }],
        selection: [{ metric: "events" }],
      });

      expect(body.errors?.[0]?.message).toContain("HAS_ANY_OF");
    });

    it("answers three aliased calendarEvents fields in one HTTP request identically to separate requests", async () => {
      expect.hasAssertions();

      const batched = await application.query(
        `query Aliased {
        c0: calendarEvents(
          filtering: [{ field: "date", operator: BETWEEN, values: ["2026-03-01", "2026-03-31"] }]
          selection: [{ metric: "events" }]
          pagination: { page: 1, limit: 2 }
        ) { ${CALENDAR_EVENTS_FIELDS} }
        c1: calendarEvents(
          filtering: [{ field: "date", operator: BETWEEN, values: ["2026-03-01", "2026-03-31"] }]
          grouping: [["body_planet"]]
          selection: [{ metric: "events" }]
        ) { ${CALENDAR_EVENTS_FIELDS} }
        c2: calendarEvents(
          filtering: [{ operator: IS_ANY_OF, values: ["body_planet_venus"] }]
          selection: [{ metric: "events" }]
        ) { ${CALENDAR_EVENTS_FIELDS} }
      }`,
      );

      expect(batched.errors).toBeUndefined();

      const [s0, s1, s2] = await Promise.all([
        read({
          filtering: [MARCH_RULE],
          pagination: { limit: 2, page: 1 },
          selection: [{ metric: "events" }],
        }),
        read({
          filtering: [MARCH_RULE],
          grouping: [["body_planet"]],
          selection: [{ metric: "events" }],
        }),
        read({
          filtering: [{ operator: "IS_ANY_OF", values: ["body_planet_venus"] }],
          selection: [{ metric: "events" }],
        }),
      ]);

      const data = batched.data as {
        c0: CalendarEventsResponse;
        c1: CalendarEventsResponse;
        c2: CalendarEventsResponse;
      };

      expect(data.c0).toStrictEqual(s0);
      expect(data.c1).toStrictEqual(s1);
      expect(data.c2).toStrictEqual(s2);
    });

    it("succeeds without any date rule and returns dataset-wide values and timezone", async () => {
      expect.hasAssertions();

      const answer = await read({
        selection: [
          { metric: "events" },
          { metric: "first-start" },
          { metric: "last-start" },
        ],
      });

      expect(answer.timezone).toBe("America/New_York");
      expect(answer.groupPage).toBeNull();
      expect(answer.eventPage?.totalCount).toBe(6);
      expect(answer.values).toStrictEqual([
        { metric: "events", previous: null, value: 6 },
        {
          metric: "first-start",
          previous: null,
          value: Date.parse("2026-03-05T03:30:00.000Z"),
        },
        {
          metric: "last-start",
          previous: null,
          value: Date.parse("2026-03-31T20:00:00.000Z"),
        },
      ]);
    });

    it("filters by a tag the Filter menu leaves out", async () => {
      expect.hasAssertions();

      const answer = await read({
        filtering: [
          { negated: true, operator: "IS_ANY_OF", values: [blockedTag.slug] },
        ],
      });

      expect(answer.eventPage?.totalCount).toBe(6);
    });

    it("rejects flag-blocked tags and appends column/tag distinct counts on groups", async () => {
      expect.hasAssertions();

      const [badGroupSecond, badSort, badSelect, withCounts] =
        await Promise.all([
          application.query(CALENDAR_EVENTS_QUERY, {
            grouping: [["body_planet"], [blockedTag.slug]],
          }),
          application.query(CALENDAR_EVENTS_QUERY, {
            sorting: [{ sortKey: "TAG", tag: unsortableTag.slug }],
          }),
          application.query(CALENDAR_EVENTS_QUERY, {
            selection: [{ tag: unselectableTag.slug }],
          }),
          read({
            filtering: [MARCH_RULE],
            grouping: [["body_planet"]],
            selection: [
              { metric: "events" },
              { column: "name" },
              { column: "duration" },
              { tag: "body_planet" },
            ],
          }),
        ]);

      expect(badGroupSecond.errors?.[0]?.message).toMatch(/isGroupable/u);
      expect(badSort.errors?.[0]?.message).toMatch(/isSortable/u);
      expect(badSelect.errors?.[0]?.message).toMatch(/isSelectable/u);

      const mars = withCounts.groupPage?.nodes.find(
        (node) => node.key === "body_planet_mars",
      );

      expect(mars?.values).toStrictEqual([
        { metric: "events", previous: null, value: 2 },
        { metric: "column:name", previous: null, value: 2 },
        { metric: "column:duration", previous: null, value: 2 },
        { metric: "tag:body_planet", previous: null, value: 1 },
      ]);
    });

    it("measures non-zero clipped durations on covered days outside an end-day filter grouped by during_day", async () => {
      expect.hasAssertions();

      const answer = await read({
        filtering: [{ operator: "IS_ANY_OF", values: ["end_day_2026_04_02"] }],
        grouping: [["during_day"]],
        selection: [{ metric: "duration" }, { metric: "total-time-percent" }],
        sorting: [
          { metric: "duration", sortDirection: "DESC", sortKey: "METRIC" },
        ],
      });

      expect(answer.groupPage?.nodes).toStrictEqual([
        {
          key: "during_day_2026_04_01",
          label: "Wednesday, April 1, 2026",
          values: [
            { metric: "duration", previous: null, value: 1440 },
            { metric: "total-time-percent", previous: null, value: 100 },
          ],
        },
        {
          key: "during_day_2026_03_31",
          label: "Tuesday, March 31, 2026",
          values: [
            { metric: "duration", previous: null, value: 480 },
            {
              metric: "total-time-percent",
              previous: null,
              value: (100 * 480) / 1440,
            },
          ],
        },
        {
          key: "during_day_2026_04_02",
          label: "Thursday, April 2, 2026",
          values: [
            { metric: "duration", previous: null, value: 360 },
            {
              metric: "total-time-percent",
              previous: null,
              value: (100 * 360) / 1440,
            },
          ],
        },
      ]);
    });

    it("counts a multi-tag event in both groups and resolves Other for a multi-entry grouping level", async () => {
      expect.hasAssertions();

      const dateRule = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-05-01", "2026-05-31"],
      };
      const conjunctEvent = await insertCalendarEvent(application.database, {
        end: "2026-05-10T11:00:00.000Z",
        name: "Mars Conjunct Venus",
        start: "2026-05-10T10:00:00.000Z",
        tags: [bodyPlanetMars, bodyPlanetVenus],
        timezone: "America/New_York",
      });
      const jupiterEvent = await insertCalendarEvent(application.database, {
        end: "2026-05-12T11:00:00.000Z",
        name: "Jupiter Ingress",
        start: "2026-05-12T10:00:00.000Z",
        tags: [bodyPlanetJupiter],
        timezone: "America/New_York",
      });

      await refreshTagViews(application.database);

      try {
        const [byPlanet, openMars, openVenus, multiEntry, openOther] =
          await Promise.all([
            read({
              filtering: [dateRule],
              grouping: [["body_planet"]],
              selection: [{ metric: "events" }],
              sorting: [
                { metric: "name", sortDirection: "ASC", sortKey: "METRIC" },
              ],
            }),
            read({
              filtering: [
                dateRule,
                { operator: "IS_ANY_OF", values: ["body_planet_mars"] },
              ],
              selection: [{ metric: "events" }],
            }),
            read({
              filtering: [
                dateRule,
                { operator: "IS_ANY_OF", values: ["body_planet_venus"] },
              ],
              selection: [{ metric: "events" }],
            }),
            read({
              filtering: [dateRule],
              grouping: [["body_planet_mars", "body_planet_venus"]],
              selection: [{ metric: "events" }],
              sorting: [
                { metric: "name", sortDirection: "ASC", sortKey: "METRIC" },
              ],
            }),
            read({
              filtering: [
                dateRule,
                {
                  negated: true,
                  operator: "IS_ANY_OF",
                  values: ["body_planet_mars", "body_planet_venus"],
                },
              ],
              selection: [{ metric: "events" }],
            }),
          ]);

        expect(byPlanet.values).toStrictEqual([
          { metric: "events", previous: null, value: 2 },
        ]);
        expect(byPlanet.groupPage?.nodes).toStrictEqual([
          {
            key: "body_planet_mars",
            label: "Body Mars",
            values: [{ metric: "events", previous: null, value: 1 }],
          },
          {
            key: "body_planet_jupiter",
            label: "Jupiter",
            values: [{ metric: "events", previous: null, value: 1 }],
          },
          {
            key: "body_planet_venus",
            label: "Venus",
            values: [{ metric: "events", previous: null, value: 1 }],
          },
        ]);
        expect(
          openMars.eventPage?.nodes.map((event) => event.name),
        ).toStrictEqual(["Mars Conjunct Venus"]);
        expect(
          openVenus.eventPage?.nodes.map((event) => event.name),
        ).toStrictEqual(["Mars Conjunct Venus"]);

        expect(multiEntry.groupPage?.nodes).toStrictEqual([
          {
            key: "body_planet_mars",
            label: "Body Mars",
            values: [{ metric: "events", previous: null, value: 1 }],
          },
          {
            key: null,
            label: "Other",
            values: [{ metric: "events", previous: null, value: 1 }],
          },
          {
            key: "body_planet_venus",
            label: "Venus",
            values: [{ metric: "events", previous: null, value: 1 }],
          },
        ]);
        expect(
          openOther.eventPage?.nodes.map((event) => event.name),
        ).toStrictEqual(["Jupiter Ingress"]);
        expect(openOther.values).toStrictEqual([
          { metric: "events", previous: null, value: 1 },
        ]);
      } finally {
        await application.database
          .repository(CalendarEvent)
          .delete([conjunctEvent.id, jupiterEvent.id]);
        await refreshTagViews(application.database);
      }
    });

    describe("an open span", () => {
      const DATES = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-07-01", "2026-07-02"],
      };
      let bounded: CalendarEvent;
      let open: CalendarEvent;

      beforeAll(async () => {
        open = await insertCalendarEvent(application.database, {
          end: "infinity",
          name: "Pluto Trine Neptune",
          start: "-infinity",
          tags: [],
        });
        bounded = await insertCalendarEvent(application.database, {
          end: "2026-07-01T17:00:00Z",
          name: "Moon Trine Venus",
          start: "2026-07-01T16:00:00Z",
          tags: [],
        });
        await refreshTagViews(application.database);
      });

      afterAll(async () => {
        await application.database
          .repository(CalendarEvent)
          .delete([bounded.id, open.id]);
        await refreshTagViews(application.database);
      });

      /** The names of the events a filter keeps on those dates, in the sort's order. */
      async function names(
        filtering: Record<string, unknown>[],
        sorting: Record<string, unknown>[] = [],
      ): Promise<(null | string | undefined)[]> {
        const { eventPage } = await read({
          filtering: [DATES, ...filtering],
          sorting,
        });

        return (eventPage?.nodes ?? []).map(({ name }) => name);
      }

      /** Each group's key and first value, on those dates. */
      async function groups(
        variables: Record<string, unknown>,
      ): Promise<unknown[]> {
        const { groupPage } = await read({ filtering: [DATES], ...variables });

        return (groupPage?.nodes ?? []).map(({ key, values }) => [
          key,
          values[0]?.value,
        ]);
      }

      it("has null edges and length", async () => {
        expect.hasAssertions();

        const { eventPage } = await read({ filtering: [DATES] });

        expect(eventPage?.nodes[0]).toStrictEqual({
          durationMinutes: null,
          end: null,
          id: open.id,
          name: "Pluto Trine Neptune",
          start: null,
          tags: [],
        });
      });

      it("is kept by a negated filter its positive leaves out, and is the longest", async () => {
        expect.hasAssertions();

        const rule = (
          field: string,
          operator: string,
          ...values: string[]
        ): Record<string, unknown> => ({ field, operator, values });
        const [both, onlyBounded, onlyOpen] = [
          ["Pluto Trine Neptune", "Moon Trine Venus"],
          ["Moon Trine Venus"],
          ["Pluto Trine Neptune"],
        ];

        // Both events: the first day is a Wednesday, and 16:00 UTC is noon there.
        await expect(
          names([rule("hour", "BETWEEN", "0", "23")]),
        ).resolves.toStrictEqual(onlyBounded);
        await expect(
          names([rule("hour", "NOT_BETWEEN", "0", "11")]),
        ).resolves.toStrictEqual(both);
        await expect(
          names([rule("weekday", "IS_ANY_OF", "3")]),
        ).resolves.toStrictEqual(onlyBounded);
        await expect(
          names([rule("weekday", "IS_NONE_OF", "3")]),
        ).resolves.toStrictEqual(onlyOpen);
        await expect(
          names([rule("duration", "IS_ANY_OF", "months")]),
        ).resolves.toStrictEqual(onlyOpen);
        await expect(
          names([rule("duration", "IS_NONE_OF", "months")]),
        ).resolves.toStrictEqual(onlyBounded);
        await expect(
          names(
            [],
            [{ metric: "duration", sortDirection: "ASC", sortKey: "METRIC" }],
          ),
        ).resolves.toStrictEqual(["Moon Trine Venus", "Pluto Trine Neptune"]);
      });

      it("is in no group of an open edge, covers the days asked for, and is measured within them", async () => {
        expect.hasAssertions();

        await expect(
          groups({ grouping: [["hour"]], selection: [{ metric: "events" }] }),
        ).resolves.toStrictEqual([
          ["hour_12", 1],
          [null, 1],
        ]);
        await expect(
          groups({
            grouping: [["end_day"]],
            selection: [{ metric: "events" }],
          }),
        ).resolves.toStrictEqual([
          ["end_day_2026_07_01", 1],
          [null, 1],
        ]);
        await expect(
          groups({
            grouping: [["duration"]],
            selection: [{ metric: "duration" }],
          }),
        ).resolves.toStrictEqual([
          ["duration_hours", 60],
          ["duration_months", 0],
        ]);
        await expect(
          groups({
            grouping: [["during_day"]],
            selection: [{ metric: "duration" }],
          }),
        ).resolves.toStrictEqual([
          ["during_day_2026_07_01", 1500],
          ["during_day_2026_07_02", 1440],
        ]);
        await expect(
          groups({
            grouping: [["during_day"]],
            selection: [{ metric: "average-duration" }],
            sorting: [
              {
                metric: "progressive-events",
                sortDirection: "DESC",
                sortKey: "METRIC",
              },
            ],
          }),
        ).resolves.toStrictEqual([
          ["during_day_2026_07_01", 750],
          ["during_day_2026_07_02", 1440],
        ]);
        await expect(
          groups({
            grouping: [["duration"]],
            selection: [{ metric: "events" }],
            sorting: [
              { metric: "start", sortDirection: "ASC", sortKey: "METRIC" },
            ],
          }),
        ).resolves.toStrictEqual([
          ["duration_months", 1],
          ["duration_hours", 1],
        ]);
        await expect(
          groups({
            grouping: [["hour"]],
            selection: [
              { column: "start" },
              { column: "end" },
              { column: "duration" },
            ],
          }),
        ).resolves.toStrictEqual([
          ["hour_12", 1],
          [null, 1],
        ]);
      });

      it("covers only the days the events reach without dates, and leaves the dataset's dates finite", async () => {
        expect.hasAssertions();

        const months = await read({ grouping: [["during_month"]] });
        const summary = await read({
          pagination: { limit: 1, page: 1 },
          selection: [{ metric: "first-start" }, { metric: "last-start" }],
        });

        expect(months.groupPage?.nodes.map(({ key }) => key)).toStrictEqual([
          "during_month_2026_03",
          "during_month_2026_04",
          "during_month_2026_05",
          "during_month_2026_06",
          "during_month_2026_07",
        ]);
        expect(summary.values.map(({ value }) => value)).toStrictEqual([
          Date.parse("2026-03-05T03:30:00Z"),
          Date.parse("2026-07-01T16:00:00Z"),
        ]);
      });
    });

    it("reads only the events that start or end in the days asked for, leaving out events running through them", async () => {
      expect.hasAssertions();

      const weekRule = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-12-07", "2026-12-13"],
      };
      // An event ending at local midnight on 14 Dec ends on 13 Dec, so the
      // following day's end key is also asked for; it reads the 14 Dec end.
      const startsOrEndsRule = {
        operator: "IS_ANY_OF",
        values: [
          ...[7, 8, 9, 10, 11, 12, 13].map(
            (day) => `day_2026_12_${String(day).padStart(2, "0")}`,
          ),
          ...[7, 8, 9, 10, 11, 12, 13, 14].map(
            (day) => `end_day_2026_12_${String(day).padStart(2, "0")}`,
          ),
        ],
      };
      const seeds = [
        {
          end: "2026-12-08T15:00:00.000Z",
          name: "Ends Inside",
          start: "2026-12-05T15:00:00.000Z",
        },
        {
          end: "2026-12-20T15:00:00.000Z",
          name: "Starts Inside",
          start: "2026-12-12T15:00:00.000Z",
        },
        {
          end: "2026-12-31T15:00:00.000Z",
          name: "Runs Through",
          start: "2026-12-01T15:00:00.000Z",
        },
        {
          end: "2026-12-09T16:00:00.000Z",
          name: "Inside One Day",
          start: "2026-12-09T15:00:00.000Z",
        },
        {
          end: "2026-12-14T05:00:00.000Z",
          name: "Ends At Midnight After",
          start: "2026-12-06T15:00:00.000Z",
        },
      ];
      const inserted = [];

      for (const seed of seeds) {
        inserted.push(
          await insertCalendarEvent(application.database, {
            ...seed,
            tags: [bodyPlanetVenus],
            timezone: "America/New_York",
          }),
        );
      }

      await refreshTagViews(application.database);

      try {
        const [startsOrEnds, overlap] = await Promise.all([
          read({
            filtering: [weekRule, startsOrEndsRule],
            selection: [{ metric: "events" }],
          }),
          read({
            filtering: [weekRule],
            selection: [{ metric: "events" }],
          }),
        ]);

        expect(
          startsOrEnds.eventPage?.nodes.map((event) => event.name).toSorted(),
        ).toStrictEqual([
          "Ends At Midnight After",
          "Ends Inside",
          "Inside One Day",
          "Starts Inside",
        ]);
        expect(startsOrEnds.eventPage?.totalCount).toBe(4);

        expect(
          overlap.eventPage?.nodes.map((event) => event.name).toSorted(),
        ).toStrictEqual([
          "Ends At Midnight After",
          "Ends Inside",
          "Inside One Day",
          "Runs Through",
          "Starts Inside",
        ]);
        expect(overlap.eventPage?.totalCount).toBe(5);
      } finally {
        await application.database
          .repository(CalendarEvent)
          .delete(inserted.map((event) => event.id));
        await refreshTagViews(application.database);
      }
    });

    it("counts a long event's days only within the dates asked for, one day group each", async () => {
      expect.hasAssertions();

      const inserted: CalendarEvent[] = [];

      try {
        inserted.push(
          await insertCalendarEvent(application.database, {
            end: "2043-01-01T15:00:00.000Z",
            name: "Long Orbit",
            start: "2026-11-20T15:00:00.000Z",
            tags: [bodyPlanetVenus],
            timezone: "America/New_York",
          }),
        );
        await refreshTagViews(application.database);

        const answer = await read({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-12-01", "2026-12-31"],
            },
          ],
          grouping: [["during_day"]],
          selection: [{ metric: "events" }],
        });

        expect(answer.groupPage?.totalCount).toBe(31);
        expect(
          answer.groupPage?.nodes.map((node) => ({
            key: node.key,
            values: node.values,
          })),
        ).toStrictEqual(
          Array.from({ length: 31 }, (_, index) => ({
            key: `during_day_2026_12_${String(index + 1).padStart(2, "0")}`,
            values: [{ metric: "events", previous: null, value: 1 }],
          })),
        );
      } finally {
        if (inserted.length > 0) {
          await application.database
            .repository(CalendarEvent)
            .delete(inserted.map((event) => event.id));
          await refreshTagViews(application.database);
        }
      }
    });

    it("counts two events on one day as two in that day's group", async () => {
      expect.hasAssertions();

      const inserted: CalendarEvent[] = [];

      try {
        for (const seed of [
          {
            end: "2026-12-15T16:00:00.000Z",
            name: "Morning Pair",
            start: "2026-12-15T15:00:00.000Z",
          },
          {
            end: "2026-12-15T18:00:00.000Z",
            name: "Evening Pair",
            start: "2026-12-15T17:00:00.000Z",
          },
        ]) {
          inserted.push(
            await insertCalendarEvent(application.database, {
              ...seed,
              tags: [bodyPlanetVenus],
              timezone: "America/New_York",
            }),
          );
        }
        await refreshTagViews(application.database);

        const answer = await read({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-12-15", "2026-12-15"],
            },
          ],
          grouping: [["during_day"]],
          selection: [{ metric: "events" }],
        });

        expect(answer.groupPage?.nodes).toStrictEqual([
          {
            key: "during_day_2026_12_15",
            label: "Tuesday, December 15, 2026",
            values: [{ metric: "events", previous: null, value: 2 }],
          },
        ]);
      } finally {
        if (inserted.length > 0) {
          await application.database
            .repository(CalendarEvent)
            .delete(inserted.map((event) => event.id));
          await refreshTagViews(application.database);
        }
      }
    });

    it("returns span counts on a top-level group and on its open subgroup call, with no events", async () => {
      expect.hasAssertions();

      const inserted: CalendarEvent[] = [];
      const dateRule = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-12-06", "2026-12-12"],
      };
      const spans = [
        { span: { first: "2026-12-06", last: "2026-12-12" } },
        { span: { first: "2026-12-08", last: "2026-12-10" } },
      ];
      const weekValue = "span:2026-12-06:2026-12-12";
      const nightsValue = "span:2026-12-08:2026-12-10";

      try {
        for (const seed of [
          {
            end: "2026-12-12T14:00:00.000Z",
            name: "Span Ferry",
            start: "2026-12-06T14:00:00.000Z",
          },
          {
            end: "2026-12-10T11:00:00.000Z",
            name: "Night Shift",
            start: "2026-12-08T23:00:00.000Z",
          },
          {
            end: "2026-12-10T05:00:00.000Z",
            name: "Midnight Close",
            start: "2026-12-08T23:00:00.000Z",
          },
        ]) {
          inserted.push(
            await insertCalendarEvent(application.database, {
              ...seed,
              tags: [bodyPlanetMars],
              timezone: "America/New_York",
            }),
          );
        }
        await refreshTagViews(application.database);

        const top = await read({
          filtering: [dateRule],
          grouping: [["body_planet"]],
          selection: [{ metric: "events" }, ...spans],
        });

        expect(top.eventPage).toBeNull();
        expect(
          top.groupPage?.nodes.find((node) => node.key === "body_planet_mars")
            ?.values,
        ).toStrictEqual([
          { metric: "events", previous: null, value: 3 },
          { metric: weekValue, previous: null, value: 1 },
          { metric: nightsValue, previous: null, value: 2 },
        ]);

        const open = await read({
          filtering: [
            dateRule,
            { operator: "IS_ANY_OF", values: ["body_planet_mars"] },
          ],
          grouping: [["during_day"]],
          selection: spans,
        });

        expect(open.eventPage).toBeNull();
        expect(
          open.groupPage?.nodes.find(
            (node) => node.key === "during_day_2026_12_08",
          )?.values,
        ).toStrictEqual([
          { metric: weekValue, previous: null, value: 1 },
          { metric: nightsValue, previous: null, value: 2 },
        ]);
      } finally {
        if (inserted.length > 0) {
          await application.database
            .repository(CalendarEvent)
            .delete(inserted.map((event) => event.id));
          await refreshTagViews(application.database);
        }
      }
    });

    it("leaves the event columns of an ungrouped read unchanged when only spans are selected", async () => {
      expect.hasAssertions();

      const inserted: CalendarEvent[] = [];

      try {
        inserted.push(
          await insertCalendarEvent(application.database, {
            end: "2026-12-12T14:00:00.000Z",
            name: "Span Ferry",
            start: "2026-12-06T14:00:00.000Z",
            tags: [bodyPlanetMars],
            timezone: "America/New_York",
          }),
        );
        await refreshTagViews(application.database);

        const answer = await read({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-12-06", "2026-12-12"],
            },
          ],
          pagination: { limit: 1, page: 1 },
          selection: [{ span: { first: "2026-12-06", last: "2026-12-12" } }],
        });

        expect(answer.groupPage).toBeNull();
        expect(answer.values).toStrictEqual([]);
        expect(answer.eventPage?.totalCount).toBe(1);
        expect(
          answer.eventPage?.nodes.map((event) => event.name),
        ).toStrictEqual(["Span Ferry"]);
        expect(
          answer.eventPage?.nodes[0]?.tags.map((tag) => tag.name),
        ).toStrictEqual(["Mars"]);
      } finally {
        if (inserted.length > 0) {
          await application.database
            .repository(CalendarEvent)
            .delete(inserted.map((event) => event.id));
          await refreshTagViews(application.database);
        }
      }
    });
  },
);
