import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { type Attribute, CalendarEvent } from "@codebase/caelundas-db";

import { attributeRepository } from "../../../../../testing/attributes/attribute-repository";
import {
  attributeCalendarEvent,
  DATABASE_TIMEOUT_MILLISECONDS,
  insertCalendarEvent,
  refreshAttributeViews,
  seedEvents,
  seedFilterAttributes,
  startEventsApplication,
} from "../../../../../testing/events-application";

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
}

/** One event returned by eventPage or calendarEvents. */
interface EventAnswer {
  attributes: { id: string; name: string; path: string }[];
  durationMinutes: null | number;
  end: null | string;
  id: string;
  name: null | string;
  start: null | string;
}

/** One group returned by calendarEvents. */
interface GroupAnswer {
  levels: { key: null | string; label: string }[];
  values: ValueAnswer[];
}

/** Page info returned in GraphQL responses. */
interface PageInfoAnswer {
  count: number;
  page: number;
  size: number;
}

/** One selected name's value in GraphQL responses. */
interface ValueAnswer {
  field: string;
  value: null | number;
}

const CALENDAR_EVENTS_FIELDS = `
  timezone
  groupPage {
    totalCount
    pageInfo { count size page }
    nodes {
      levels { key label }
      values { field value }
    }
  }
  eventPage {
    totalCount
    pageInfo { count size page }
    nodes {
      id
      name
      start
      end
      durationMinutes
      attributes { id name path }
    }
  }
`;

const CALENDAR_EVENTS_QUERY = `
  query CalendarEvents(
    $filtering: [FilterItemInput!]
    $grouping: [[String!]!]
    $sorting: [SortLevelInput!]
    $selection: [String!]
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
    let bodyJupiter: Attribute;
    let bodyMars: Attribute;
    let bodyVenus: Attribute;
    let groupOnlyRoot: Attribute;
    let groupOnlyLeaf: Attribute;
    let blockedAttribute: Attribute;
    let unselectableAttribute: Attribute;
    let unsortableAttribute: Attribute;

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
      await seedFilterAttributes(application.database);
      const attributes = attributeRepository(application.database.dataSource);
      const body = await attributes.findOneByOrFail({ key: "body" });

      const [jupiter, venus] = [
        await attributes.save(
          attributes.create({
            name: "Jupiter",
            parent: body,
            slug: "jupiter",
          }),
        ),
        await attributes.save(
          attributes.create({
            name: "Venus",
            parent: body,
            slug: "venus",
          }),
        ),
      ];
      bodyJupiter = jupiter;
      bodyVenus = venus;
      bodyMars = await attributes.findOneByOrFail({ key: "body_mars" });
      groupOnlyRoot = await attributes.save(
        attributes.create({ name: "Orbit", slug: "orbit" }),
      );
      groupOnlyLeaf = await attributes.save(
        attributes.create({
          name: "Inner",
          parent: groupOnlyRoot,
          slug: "inner",
        }),
      );
      blockedAttribute = await attributes.save(
        attributes.create({ name: "Secret", slug: "secret" }),
      );
      unselectableAttribute = await attributes.save(
        attributes.create({ name: "HiddenSelect", slug: "hidden-select" }),
      );
      unsortableAttribute = await attributes.save(
        attributes.create({ name: "HiddenSort", slug: "hidden-sort" }),
      );

      const rawAttributes =
        application.database.dataSource.getRepository("Attribute");

      await rawAttributes.update(groupOnlyRoot.id, {
        isFilterable: false,
        isGroupable: true,
      });
      await rawAttributes.update(groupOnlyLeaf.id, {
        isFilterable: false,
        isGroupable: true,
      });
      await rawAttributes.update(blockedAttribute.id, {
        isFilterable: false,
        isGroupable: false,
      });
      await rawAttributes.update(unselectableAttribute.id, {
        isSelectable: false,
      });
      await rawAttributes.update(unsortableAttribute.id, { isSortable: false });

      await attributeCalendarEvent(application.database, "Mars Retrograde", [
        groupOnlyLeaf,
      ]);
      await insertCalendarEvent(application.database, {
        attributes: [bodyVenus, groupOnlyLeaf],
        end: "2026-03-15T14:00:00.000Z",
        name: "Venus Trine Jupiter",
        start: "2026-03-15T12:00:00.000Z",
        timezone: "America/New_York",
      });
      await insertCalendarEvent(application.database, {
        attributes: [bodyVenus],
        end: "2026-04-02T10:00:00.000Z",
        name: "April Crossing",
        start: "2026-03-31T20:00:00.000Z",
        timezone: "America/New_York",
      });

      await refreshAttributeViews(application.database);
    }, DATABASE_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await application.stop();
    }, DATABASE_TIMEOUT_MILLISECONDS);

    it("returns timezone, metric values, and paged events when ungrouped", async () => {
      expect.hasAssertions();

      const [whole, unified] = await Promise.all([
        read({
          filtering: [MARCH_RULE],
          selection: ["events", "total-duration", "first-start", "last-start"],
        }),
        read({ filtering: [MARCH_RULE], pagination: { page: 1, size: 3 } }),
      ]);

      expect(whole.eventPage).toBeNull();
      expect(whole.groupPage?.nodes[0]?.levels).toStrictEqual([]);
      expect(unified.groupPage).toBeNull();
      expect(unified.timezone).toBe("America/New_York");
      expect(whole.groupPage?.nodes[0]?.values).toStrictEqual([
        { field: "events", value: 6 },
        { field: "total-duration", value: 2610 },
        {
          field: "first-start",
          value: Date.parse("2026-03-05T03:30:00.000Z"),
        },
        {
          field: "last-start",
          value: Date.parse("2026-03-31T20:00:00.000Z"),
        },
      ]);
      expect(unified.eventPage?.totalCount).toBe(6);
      expect(unified.eventPage?.pageInfo).toStrictEqual({
        count: 2,
        page: 1,
        size: 3,
      });
      expect(unified.eventPage?.nodes.map((event) => event.name)).toStrictEqual(
        ["Mars Retrograde", "Moon Conjunct Mars", "Venus Trine Jupiter"],
      );
    });

    it("groups by body into body groups and Other with events values and no eventPage", async () => {
      expect.hasAssertions();

      const answer = await read({
        filtering: [MARCH_RULE],
        grouping: [["body"]],
        selection: ["events"],
        sorting: [
          { field: "events", order: "DESCENDING" },
          { field: "name", order: "ASCENDING" },
        ],
      });

      expect(answer.eventPage).toBeNull();
      expect(answer.groupPage?.totalCount).toBe(4);
      expect(answer.groupPage?.nodes).toStrictEqual([
        {
          levels: [{ key: "body-mars", label: "Mars" }],
          values: [{ field: "events", value: 2 }],
        },
        {
          levels: [{ key: null, label: "Other" }],
          values: [{ field: "events", value: 2 }],
        },
        {
          levels: [{ key: "body-venus", label: "Venus" }],
          values: [{ field: "events", value: 2 }],
        },
        {
          levels: [{ key: "body-moon", label: "Moon" }],
          values: [{ field: "events", value: 1 }],
        },
      ]);
    });

    it("measures and groups a whole set of no events from the statement", async () => {
      expect.hasAssertions();

      const answer = await read({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["1801-01-01", "1801-01-31"],
          },
        ],
        selection: ["events", "median-duration", "covered-percent"],
      });

      expect(answer.groupPage).toStrictEqual({
        nodes: [
          {
            levels: [],
            values: [
              { field: "events", value: 0 },
              { field: "median-duration", value: null },
              { field: "covered-percent", value: 0 },
            ],
          },
        ],
        pageInfo: { count: 1, page: 1, size: 100 },
        totalCount: 1,
      });
    });

    it("refuses a selection that both measures and pages the ungrouped events, or an unknown name", async () => {
      expect.hasAssertions();

      const [mixed, unknown] = await Promise.all([
        application.query(CALENDAR_EVENTS_QUERY, {
          selection: ["name", "events"],
        }),
        application.query(CALENDAR_EVENTS_QUERY, { selection: ["day:2026"] }),
      ]);

      expect(mixed.errors?.[0]?.message).toMatch(/not both/u);
      expect(unknown.errors?.[0]?.message).toMatch(
        /Unknown selection "day:2026"/u,
      );
    });

    it("opens attribute, group-only attribute, time edge and Other groups via filtering", async () => {
      expect.hasAssertions();

      const [
        mars,
        groupOnly,
        startMonth,
        endDay,
        endMonth,
        other,
        marsWhole,
        otherWhole,
      ] = await Promise.all([
        read({
          filtering: [
            MARCH_RULE,
            { operator: "IS_ANY_OF", values: ["body-mars"] },
          ],
        }),
        read({
          filtering: [
            MARCH_RULE,
            { operator: "IS_ANY_OF", values: ["orbit-inner"] },
          ],
        }),
        read({
          filtering: [{ operator: "IS_ANY_OF", values: ["month-2026-03"] }],
        }),
        read({
          filtering: [
            { operator: "IS_ANY_OF", values: ["end-day-2026-04-02"] },
          ],
        }),
        read({
          filtering: [{ operator: "IS_ANY_OF", values: ["end-month-2026-04"] }],
        }),
        read({
          filtering: [
            MARCH_RULE,
            {
              negated: true,
              operator: "IS_ANY_OF",
              values: ["body"],
            },
          ],
        }),
        read({
          filtering: [
            MARCH_RULE,
            { operator: "IS_ANY_OF", values: ["body-mars"] },
          ],
          selection: ["events"],
        }),
        read({
          filtering: [
            MARCH_RULE,
            {
              negated: true,
              operator: "IS_ANY_OF",
              values: ["body"],
            },
          ],
          selection: ["events"],
        }),
      ]);

      expect(mars.eventPage?.nodes.map((event) => event.name)).toStrictEqual([
        "Mars Retrograde",
        "Moon Conjunct Mars",
      ]);
      expect(marsWhole.groupPage?.nodes[0]?.values).toStrictEqual([
        { field: "events", value: 2 },
      ]);

      expect(
        groupOnly.eventPage?.nodes.map((event) => event.name),
      ).toStrictEqual(["Mars Retrograde", "Venus Trine Jupiter"]);

      expect(startMonth.eventPage?.totalCount).toBe(6);

      expect(endDay.eventPage?.nodes.map((event) => event.name)).toStrictEqual([
        "April Crossing",
      ]);

      expect(
        endMonth.eventPage?.nodes.map((event) => event.name),
      ).toStrictEqual(["April Crossing"]);

      expect(other.eventPage?.nodes.map((event) => event.name)).toStrictEqual([
        "Sun Enters Aries",
        "Equinox Watch",
      ]);
      expect(otherWhole.groupPage?.nodes[0]?.values).toStrictEqual([
        { field: "events", value: 2 },
      ]);
    });

    it("reads one is_any_of rule as a flat union and two rules as an intersection", async () => {
      expect.hasAssertions();

      const [union, intersection] = await Promise.all([
        read({
          filtering: [
            {
              operator: "IS_ANY_OF",
              values: ["sign-taurus", "sign-aries"],
            },
          ],
        }),
        read({
          filtering: [
            { operator: "IS_ANY_OF", values: ["sign-portion-whole"] },
            { operator: "IS_ANY_OF", values: ["sign-aries"] },
          ],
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
        filtering: [{ operator: "HAS_ANY_OF", values: ["body-mars"] }],
        selection: ["events"],
      });

      expect(body.errors?.[0]?.message).toContain("HAS_ANY_OF");
    });

    it("answers three aliased calendarEvents fields in one HTTP request identically to separate requests", async () => {
      expect.hasAssertions();

      const batched = await application.query(
        `query Aliased {
        c0: calendarEvents(
          filtering: [{ field: "date", operator: BETWEEN, values: ["2026-03-01", "2026-03-31"] }]
          pagination: { page: 1, size: 2 }
        ) { ${CALENDAR_EVENTS_FIELDS} }
        c1: calendarEvents(
          filtering: [{ field: "date", operator: BETWEEN, values: ["2026-03-01", "2026-03-31"] }]
          grouping: [["body"]]
          selection: ["events"]
        ) { ${CALENDAR_EVENTS_FIELDS} }
        c2: calendarEvents(
          filtering: [{ operator: IS_ANY_OF, values: ["body-venus"] }]
          selection: ["events"]
        ) { ${CALENDAR_EVENTS_FIELDS} }
      }`,
      );

      expect(batched.errors).toBeUndefined();

      const [s0, s1, s2] = await Promise.all([
        read({
          filtering: [MARCH_RULE],
          pagination: { page: 1, size: 2 },
        }),
        read({
          filtering: [MARCH_RULE],
          grouping: [["body"]],
          selection: ["events"],
        }),
        read({
          filtering: [{ operator: "IS_ANY_OF", values: ["body-venus"] }],
          selection: ["events"],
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

      const [answer, whole] = await Promise.all([
        read({}),
        read({ selection: ["events", "first-start", "last-start"] }),
      ]);

      expect(answer.timezone).toBe("America/New_York");
      expect(answer.groupPage).toBeNull();
      expect(answer.eventPage?.totalCount).toBe(6);
      expect(whole.groupPage?.nodes[0]?.values).toStrictEqual([
        { field: "events", value: 6 },
        {
          field: "first-start",
          value: Date.parse("2026-03-05T03:30:00.000Z"),
        },
        {
          field: "last-start",
          value: Date.parse("2026-03-31T20:00:00.000Z"),
        },
      ]);
    });

    it("filters by an attribute the Filter menu leaves out", async () => {
      expect.hasAssertions();

      const answer = await read({
        filtering: [
          {
            negated: true,
            operator: "IS_ANY_OF",
            values: [blockedAttribute.slug],
          },
        ],
      });

      expect(answer.eventPage?.totalCount).toBe(6);
    });

    it("rejects flag-blocked attributes and appends column/attribute distinct counts on groups", async () => {
      expect.hasAssertions();

      const [badGroupSecond, badSort, badSelect, withCounts] =
        await Promise.all([
          application.query(CALENDAR_EVENTS_QUERY, {
            grouping: [["body"], [blockedAttribute.slug]],
          }),
          application.query(CALENDAR_EVENTS_QUERY, {
            sorting: [{ field: unsortableAttribute.slug, order: "ASCENDING" }],
          }),
          application.query(CALENDAR_EVENTS_QUERY, {
            selection: [unselectableAttribute.slug],
          }),
          read({
            filtering: [MARCH_RULE],
            grouping: [["body"]],
            selection: ["events", "name", "duration", "body"],
          }),
        ]);

      expect(badGroupSecond.errors?.[0]?.message).toMatch(/isGroupable/u);
      expect(badSort.errors?.[0]?.message).toMatch(/isSortable/u);
      expect(badSelect.errors?.[0]?.message).toMatch(/isSelectable/u);

      const mars = withCounts.groupPage?.nodes.find(
        ({ levels }) => levels[0]?.key === "body-mars",
      );

      expect(mars?.values).toStrictEqual([
        { field: "events", value: 2 },
        { field: "name", value: 2 },
        { field: "duration", value: 2 },
        { field: "body", value: 2 },
      ]);
    });

    it("counts a multi-attribute event in both groups and resolves Other for a multi-entry grouping level", async () => {
      expect.hasAssertions();

      const dateRule = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-05-01", "2026-05-31"],
      };
      const conjunctEvent = await insertCalendarEvent(application.database, {
        attributes: [bodyMars, bodyVenus],
        end: "2026-05-10T11:00:00.000Z",
        name: "Mars Conjunct Venus",
        start: "2026-05-10T10:00:00.000Z",
        timezone: "America/New_York",
      });
      const jupiterEvent = await insertCalendarEvent(application.database, {
        attributes: [bodyJupiter],
        end: "2026-05-12T11:00:00.000Z",
        name: "Jupiter Ingress",
        start: "2026-05-12T10:00:00.000Z",
        timezone: "America/New_York",
      });

      await refreshAttributeViews(application.database);

      try {
        const [
          byBody,
          openMars,
          openVenus,
          multiEntry,
          openOther,
          whole,
          otherWhole,
        ] = await Promise.all([
          read({
            filtering: [dateRule],
            grouping: [["body"]],
            selection: ["events"],
            sorting: [{ field: "name", order: "ASCENDING" }],
          }),
          read({
            filtering: [
              dateRule,
              { operator: "IS_ANY_OF", values: ["body-mars"] },
            ],
          }),
          read({
            filtering: [
              dateRule,
              { operator: "IS_ANY_OF", values: ["body-venus"] },
            ],
          }),
          read({
            filtering: [dateRule],
            grouping: [["body-mars", "body-venus"]],
            selection: ["events"],
            sorting: [{ field: "name", order: "ASCENDING" }],
          }),
          read({
            filtering: [
              dateRule,
              {
                negated: true,
                operator: "IS_ANY_OF",
                values: ["body-mars", "body-venus"],
              },
            ],
          }),
          read({ filtering: [dateRule], selection: ["events"] }),
          read({
            filtering: [
              dateRule,
              {
                negated: true,
                operator: "IS_ANY_OF",
                values: ["body-mars", "body-venus"],
              },
            ],
            selection: ["events"],
          }),
        ]);

        expect(whole.groupPage?.nodes[0]?.values).toStrictEqual([
          { field: "events", value: 2 },
        ]);
        expect(byBody.groupPage?.nodes).toStrictEqual([
          {
            levels: [{ key: "body-jupiter", label: "Jupiter" }],
            values: [{ field: "events", value: 1 }],
          },
          {
            levels: [{ key: "body-mars", label: "Mars" }],
            values: [{ field: "events", value: 1 }],
          },
          {
            levels: [{ key: "body-venus", label: "Venus" }],
            values: [{ field: "events", value: 1 }],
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
            levels: [{ key: "body-mars", label: "Mars" }],
            values: [{ field: "events", value: 1 }],
          },
          {
            levels: [{ key: null, label: "Other" }],
            values: [{ field: "events", value: 1 }],
          },
          {
            levels: [{ key: "body-venus", label: "Venus" }],
            values: [{ field: "events", value: 1 }],
          },
        ]);
        expect(
          openOther.eventPage?.nodes.map((event) => event.name),
        ).toStrictEqual(["Jupiter Ingress"]);
        expect(otherWhole.groupPage?.nodes[0]?.values).toStrictEqual([
          { field: "events", value: 1 },
        ]);
      } finally {
        await application.database
          .repository(CalendarEvent)
          .delete([conjunctEvent.id, jupiterEvent.id]);
        await refreshAttributeViews(application.database);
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
          attributes: [],
          end: "infinity",
          name: "Pluto Trine Neptune",
          start: "-infinity",
        });
        bounded = await insertCalendarEvent(application.database, {
          attributes: [],
          end: "2026-07-01T17:00:00Z",
          name: "Moon Trine Venus",
          start: "2026-07-01T16:00:00Z",
        });
        await refreshAttributeViews(application.database);
      });

      afterAll(async () => {
        await application.database
          .repository(CalendarEvent)
          .delete([bounded.id, open.id]);
        await refreshAttributeViews(application.database);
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

        return (groupPage?.nodes ?? []).map(({ levels, values }) => [
          levels[0]?.key,
          values[0]?.value,
        ]);
      }

      it("has null edges and length", async () => {
        expect.hasAssertions();

        const { eventPage } = await read({ filtering: [DATES] });

        expect(eventPage?.nodes[0]).toStrictEqual({
          attributes: [],
          durationMinutes: null,
          end: null,
          id: open.id,
          name: "Pluto Trine Neptune",
          start: null,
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
          names([], [{ field: "duration", order: "ASCENDING" }]),
        ).resolves.toStrictEqual(["Moon Trine Venus", "Pluto Trine Neptune"]);
      });

      it("is in no group of an open edge, and is measured within the days asked for", async () => {
        expect.hasAssertions();

        await expect(
          groups({ grouping: [["hour"]], selection: ["events"] }),
        ).resolves.toStrictEqual([
          ["hour-12", 1],
          [null, 1],
        ]);
        await expect(
          groups({
            grouping: [["end-day"]],
            selection: ["events"],
          }),
        ).resolves.toStrictEqual([
          ["end-day-2026-07-01", 1],
          [null, 1],
        ]);
        await expect(
          groups({
            grouping: [["hour"]],
            selection: ["total-duration"],
          }),
        ).resolves.toStrictEqual([
          ["hour-12", 60],
          [null, 0],
        ]);
        await expect(
          groups({
            grouping: [["hour"]],
            selection: ["events"],
            sorting: [{ field: "start", order: "ASCENDING" }],
          }),
        ).resolves.toStrictEqual([
          [null, 1],
          ["hour-12", 1],
        ]);
        await expect(
          groups({
            grouping: [["hour"]],
            selection: ["start", "end", "duration"],
          }),
        ).resolves.toStrictEqual([
          ["hour-12", 1],
          [null, 1],
        ]);
      });

      it("leaves the dataset's dates finite", async () => {
        expect.hasAssertions();

        const summary = await read({
          selection: ["first-start", "last-start"],
        });

        expect(
          summary.groupPage?.nodes[0]?.values.map(({ value }) => value),
        ).toStrictEqual([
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
            (day) => `day-2026-12-${String(day).padStart(2, "0")}`,
          ),
          ...[7, 8, 9, 10, 11, 12, 13, 14].map(
            (day) => `end-day-2026-12-${String(day).padStart(2, "0")}`,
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
            attributes: [bodyVenus],
            timezone: "America/New_York",
          }),
        );
      }

      await refreshAttributeViews(application.database);

      try {
        const [startsOrEnds, overlap] = await Promise.all([
          read({
            filtering: [weekRule, startsOrEndsRule],
          }),
          read({
            filtering: [weekRule],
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
        await refreshAttributeViews(application.database);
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
              attributes: [bodyVenus],
              timezone: "America/New_York",
            }),
          );
        }
        await refreshAttributeViews(application.database);

        const answer = await read({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-12-15", "2026-12-15"],
            },
          ],
          grouping: [["day"]],
          selection: ["events"],
        });

        expect(answer.groupPage?.nodes).toStrictEqual([
          {
            levels: [
              {
                key: "day-2026-12-15",
                label: "Tuesday, December 15, 2026",
              },
            ],
            values: [{ field: "events", value: 2 }],
          },
        ]);
      } finally {
        if (inserted.length > 0) {
          await application.database
            .repository(CalendarEvent)
            .delete(inserted.map((event) => event.id));
          await refreshAttributeViews(application.database);
        }
      }
    });

    it("counts a group's events running through a span by a filter on both its days", async () => {
      expect.hasAssertions();

      const inserted: CalendarEvent[] = [];
      const dateRule = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-12-06", "2026-12-12"],
      };
      const through = (first: string, last: string): unknown[] => [
        dateRule,
        ...[first, last].map((day) => ({
          field: "date",
          operator: "BETWEEN",
          values: [day, day],
        })),
      ];
      const week = through("2026-12-06", "2026-12-12");
      const within = through("2026-12-08", "2026-12-10");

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
          // Ends at local midnight, so its end day is the 10th.
          {
            end: "2026-12-10T05:00:00.000Z",
            name: "Midnight Close",
            start: "2026-12-08T23:00:00.000Z",
          },
        ]) {
          inserted.push(
            await insertCalendarEvent(application.database, {
              ...seed,
              attributes: [bodyMars],
              timezone: "America/New_York",
            }),
          );
        }
        await refreshAttributeViews(application.database);

        const [weekly, inner] = await Promise.all([
          read({
            filtering: week,
            grouping: [["body"]],
            selection: ["events"],
          }),
          read({
            filtering: within,
            grouping: [["body"]],
            selection: ["events"],
          }),
        ]);
        const counts = (answer: CalendarEventsResponse): unknown[] =>
          (answer.groupPage?.nodes ?? []).map(({ levels, values }) => [
            levels[0]?.key,
            values[0]?.value,
          ]);

        expect(counts(weekly)).toStrictEqual([["body-mars", 1]]);
        expect(counts(inner)).toStrictEqual([["body-mars", 3]]);
      } finally {
        if (inserted.length > 0) {
          await application.database
            .repository(CalendarEvent)
            .delete(inserted.map((event) => event.id));
          await refreshAttributeViews(application.database);
        }
      }
    });

    it("groups and filters by the decade and century an event starts and ends in", async () => {
      expect.hasAssertions();

      const inserted: CalendarEvent[] = [];
      const dates = {
        field: "date",
        operator: "BETWEEN",
        values: ["1999-12-31", "2000-01-01"],
      };
      const keys = async (level: string): Promise<unknown[]> => {
        const { groupPage } = await read({
          filtering: [dates],
          grouping: [[level]],
          selection: ["events"],
          sorting: [{ field: "name", order: "ASCENDING" }],
        });

        return (groupPage?.nodes ?? []).map(({ levels, values }) => [
          levels[0]?.key,
          levels[0]?.label,
          values[0]?.value,
        ]);
      };

      try {
        for (const [name, start, end] of [
          ["Old Century", "1999-12-31T12:00:00Z", "1999-12-31T13:00:00Z"],
          ["New Century", "2000-01-01T12:00:00Z", "2000-01-01T13:00:00Z"],
          ["Turn", "1999-12-31T12:00:00Z", "2000-01-01T12:00:00Z"],
        ] as const) {
          inserted.push(
            await insertCalendarEvent(application.database, {
              attributes: [],
              end,
              name,
              start,
              timezone: "America/New_York",
            }),
          );
        }
        await refreshAttributeViews(application.database);

        await expect(keys("decade")).resolves.toStrictEqual([
          ["decade-1990", "1990s", 2],
          ["decade-2000", "2000s", 1],
        ]);
        await expect(keys("end-decade")).resolves.toStrictEqual([
          ["end-decade-1990", "1990s", 1],
          ["end-decade-2000", "2000s", 2],
        ]);
        await expect(keys("century")).resolves.toStrictEqual([
          ["century-1900", "1900s", 2],
          ["century-2000", "2000s", 1],
        ]);
        await expect(keys("end-century")).resolves.toStrictEqual([
          ["end-century-1900", "1900s", 1],
          ["end-century-2000", "2000s", 2],
        ]);

        const [opened, ended] = await Promise.all([
          read({
            filtering: [
              { operator: "IS_ANY_OF", values: ["century-1900"] },
              dates,
            ],
          }),
          read({
            filtering: [
              { operator: "IS_ANY_OF", values: ["end-decade-2000"] },
              dates,
            ],
          }),
        ]);

        expect(opened.eventPage?.nodes.map(({ name }) => name)).toStrictEqual([
          "Old Century",
          "Turn",
        ]);
        expect(ended.eventPage?.nodes.map(({ name }) => name)).toStrictEqual([
          "Turn",
          "New Century",
        ]);
      } finally {
        await application.database
          .repository(CalendarEvent)
          .delete(inserted.map((event) => event.id));
        await refreshAttributeViews(application.database);
      }
    });

    it.each([
      ["start", "day, week, month, year, decade, century, weekday, hour"],
      [
        "end",
        "end-day, end-week, end-month, end-year, end-decade, end-century, end-weekday, end-hour",
      ],
    ])(
      "refuses grouping by a bare %s, naming its steps",
      async (edge, steps) => {
        expect.hasAssertions();

        for (const grouping of [[[edge]], [[edge, "body"]]]) {
          const body = await application.query(CALENDAR_EVENTS_QUERY, {
            grouping,
          });

          expect(body.errors?.[0]?.message).toBe(
            `"${edge}" groups by one of its steps: ${steps}.`,
          );
        }
      },
    );
  },
);
