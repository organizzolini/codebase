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

    it("answers an open span with null edges, groups it by the days asked for, and keeps the dataset's dates finite", async () => {
      expect.hasAssertions();

      const { id } = await insertCalendarEvent(application.database, {
        end: "infinity",
        name: "Pluto Trine Neptune",
        start: "-infinity",
        tags: [],
      });
      const dates = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-07-01", "2026-07-02"],
      };
      const listed = await read({ filtering: [dates] });
      const grouped = await read({
        filtering: [dates],
        grouping: [["during_day"]],
        selection: [{ metric: "duration" }],
      });
      const everything = await read({ grouping: [["during_month"]] });
      const summary = await read({
        pagination: { limit: 1, page: 1 },
        selection: [{ metric: "first-start" }, { metric: "last-start" }],
      });

      expect(listed.eventPage?.nodes).toStrictEqual([
        {
          durationMinutes: null,
          end: null,
          id,
          name: "Pluto Trine Neptune",
          start: null,
          tags: [],
        },
      ]);
      expect(
        grouped.groupPage?.nodes.map(({ key, values }) => [
          key,
          values[0]?.value,
        ]),
      ).toStrictEqual([
        ["during_day_2026_07_01", 1440],
        ["during_day_2026_07_02", 1440],
      ]);
      expect(everything.groupPage?.nodes.map(({ key }) => key)).toStrictEqual([
        "during_month_2026_03",
        "during_month_2026_04",
      ]);
      expect(summary.values.map(({ value }) => value)).toStrictEqual([
        Date.parse("2026-03-05T03:30:00Z"),
        Date.parse("2026-03-31T20:00:00Z"),
      ]);

      await application.database.repository(CalendarEvent).delete(id);
    });
  },
);
