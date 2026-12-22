import { getRepositoryToken } from "@nestjs/typeorm";
import { In, LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createCalendarEventRow,
  createCalendarEventTagRow,
  createFakeQueryBuilder,
} from "../../../testing/calendar-event-rows";
import { createTags } from "../../../testing/tags/tag-index";
import { FilteringService } from "../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/event-filter-values/event-filter-values.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventsService } from "./events.service";
import { GroupingService } from "./modules/grouping/grouping.service";
import { GroupingPeriodsService } from "./modules/grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "./modules/grouping/modules/grouping-tree/grouping-tree.service";
import { SortingService } from "./modules/sorting/sorting.service";

import type { CalendarEventRowFields } from "../../../testing/calendar-event-rows";
import type { EventRecord } from "./events.types";
import type { Repository } from "typeorm";

const MARS = "0199b1a0-0000-7000-8000-000000000001";
const PLANET = "0199b1a0-0000-7000-8000-000000000002";
const MARS_KEY = "planet_mars";

/** Builds the service over the given rows and links, with the real services beside it. */
async function build(
  rows: readonly CalendarEventRowFields[],
  linked: readonly (readonly [string, string])[] = [],
  raw: readonly unknown[] = [],
  options: Readonly<{
    facetRows?: readonly { count: string; tagId: string }[];
    schema?: string;
  }> = {},
): Promise<{
  eventFind: ReturnType<typeof vi.fn<Repository<CalendarEvent>["find"]>>;
  index: Awaited<ReturnType<typeof createTags>>["index"];
  linkFind: ReturnType<typeof vi.fn<Repository<CalendarEventTag>["find"]>>;
  linkQuery: ReturnType<typeof vi.fn<Repository<CalendarEventTag>["query"]>>;
  service: EventsService;
}> {
  const { index, service: tags } = await createTags([
    {
      children: [{ id: MARS, key: MARS_KEY, name: "Mars" }],
      id: PLANET,
      key: "planet",
      name: "Planet",
    },
  ]);
  const eventRows = rows.map((row) => createCalendarEventRow(row));
  const eventBuilder = createFakeQueryBuilder(eventRows, raw);
  const eventFind = vi
    .fn<Repository<CalendarEvent>["find"]>()
    .mockResolvedValue(eventRows);
  const linkFind = vi
    .fn<Repository<CalendarEventTag>["find"]>()
    .mockResolvedValue(
      linked.map(([event, tag]) => createCalendarEventTagRow(event, tag)),
    );
  const linkQuery = vi
    .fn<Repository<CalendarEventTag>["query"]>()
    .mockResolvedValue(
      options.facetRows ?? linked.map(([, tagId]) => ({ count: "1", tagId })),
    );
  const { instance } = await buildTestingModule(EventsService, {
    providers: [
      EventFilterCalendarFieldsService,
      EventFilterNumbersService,
      EventFilterTimeKeysService,
      EventFilterValuesService,
      FilteringService,
      GroupingPeriodsService,
      GroupingTreeService,
      NaturalOrderService,
      GroupingService,
      SortingService,
      { provide: TagsService, useValue: tags },
      {
        provide: getRepositoryToken(CalendarEvent),
        useValue: { createQueryBuilder: () => eventBuilder, find: eventFind },
      },
      {
        provide: getRepositoryToken(CalendarEventTag),
        useValue: {
          find: linkFind,
          metadata: { schema: options.schema },
          query: linkQuery,
        },
      },
    ],
  });

  return { eventFind, index, linkFind, linkQuery, service: instance };
}

/** The ids of a list of events, in order. */
function ids(events: readonly EventRecord[]): string[] {
  return events.map(({ id }) => id);
}

/** An event row that starts and ends at the same instant, one a day apart from the next. */
function row(name: string, start: string, end = start): CalendarEventRowFields {
  return { end, id: name, name, start };
}

describe(EventsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventsService, {
      providers: [
        { provide: getRepositoryToken(CalendarEvent), useValue: {} },
        { provide: getRepositoryToken(CalendarEventTag), useValue: {} },
        { provide: FilteringService, useValue: {} },
        { provide: GroupingService, useValue: {} },
        { provide: NaturalOrderService, useValue: {} },
        { provide: SortingService, useValue: {} },
        { provide: TagsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(EventsService);
  });

  describe("describeDataset", () => {
    it("describes the dataset from its count, span and busiest zone", async () => {
      expect.hasAssertions();

      const start = new Date("2026-03-01T00:00:00Z");
      const end = new Date("2026-03-02T00:00:00Z");
      const { service } = await build(
        [],
        [],
        [{ count: "2", end, start }, { timezone: "America/New_York" }],
      );

      await expect(service.describeDataset()).resolves.toStrictEqual({
        count: 2,
        end,
        start,
        timezone: "America/New_York",
      });
    });

    it("describes an empty dataset as null", async () => {
      expect.hasAssertions();

      const empty = await build([], [], [{ count: "0" }, undefined]);
      const noZone = await build([], [], [{ count: "1" }, undefined]);

      await expect(empty.service.describeDataset()).resolves.toBeNull();
      await expect(noZone.service.describeDataset()).resolves.toBeNull();
    });
  });

  describe("summarizeDataset", () => {
    it("summarizes count, earliest and latest start, and busiest zone in SQL", async () => {
      expect.hasAssertions();

      const firstStart = new Date("2026-01-01T00:00:00.000Z");
      const lastStart = new Date("2026-12-31T23:00:00.000Z");
      const { service } = await build(
        [],
        [],
        [
          { count: "125000", firstStart, lastStart },
          { timezone: "America/New_York" },
        ],
      );

      await expect(service.summarizeDataset()).resolves.toStrictEqual({
        count: 125_000,
        firstStart,
        lastStart,
        timezone: "America/New_York",
      });
    });

    it("returns null when the dataset is empty or has no timezone", async () => {
      expect.hasAssertions();

      const empty = await build([], [], [{ count: "0" }, undefined]);
      const noZone = await build([], [], [{ count: "1" }, undefined]);

      await expect(empty.service.summarizeDataset()).resolves.toBeNull();
      await expect(noZone.service.summarizeDataset()).resolves.toBeNull();
    });
  });

  describe("findFirstEvents", () => {
    it("loads only the earliest limited rows and their tag links", async () => {
      expect.hasAssertions();

      const { index, linkFind, service } = await build(
        [row("e1", "2026-03-01T00:00:00.000Z")],
        [
          ["e1", MARS],
          ["e1", PLANET],
        ],
      );
      const events = await service.findFirstEvents(1, index);

      expect(events).toHaveLength(1);
      expect(events[0]?.directTagIds).toStrictEqual([MARS, PLANET]);
      expect(linkFind).toHaveBeenCalledExactlyOnceWith({
        where: { calendarEventId: In(["e1"]) },
      });
    });

    it("returns empty without querying links when no rows exist", async () => {
      expect.hasAssertions();

      const { index, linkFind, service } = await build([]);

      await expect(service.findFirstEvents(1, index)).resolves.toStrictEqual(
        [],
      );
      expect(linkFind).not.toHaveBeenCalled();
    });
  });

  describe("findEvents", () => {
    it("reads each event with its tags, their ancestors and what the columns give", async () => {
      expect.hasAssertions();

      const { index, service } = await build(
        [
          {
            end: "2026-03-05T05:00:00.000Z",
            id: "e1",
            name: "Mars Retrograde",
            note: "stations",
            start: "2026-03-05T03:30:00.000Z",
            startLocalDay: "2026-03-04",
            startLocalHour: 22,
            timezone: "America/New_York",
          },
        ],
        [["e1", MARS]],
      );
      const [event] = await service.findEvents({}, null, { index });

      expect(event).toMatchObject({
        allTagIds: new Set([MARS, PLANET]),
        directTagIds: [MARS],
        durationMinutes: 90,
        endLocalDay: "2026-03-05",
        endLocalHour: 0,
        id: "e1",
        startLocalDay: "2026-03-04",
        startLocalHour: 22,
        timezone: "America/New_York",
      });
      expect(event?.tags).toStrictEqual([
        {
          depth: 1,
          id: MARS_KEY,
          name: "Mars",
          names: ["Planet", "Mars"],
          path: "planet_mars",
          slug: "mars",
        },
      ]);
    });

    it("reads an open span as open edges, with no duration and no local hour at the open end", async () => {
      expect.hasAssertions();

      const { index, service } = await build(
        [
          {
            end: "infinity",
            id: "open",
            name: "Great Attractor",
            start: "-infinity",
            startLocalDay: "-infinity",
            startLocalHour: null,
            timezone: "UTC",
          },
        ],
        [],
      );
      const [event] = await service.findEvents({}, null, { index });

      expect(event).toMatchObject({
        durationMinutes: null,
        end: null,
        endLocalHour: null,
        id: "open",
        start: null,
        startLocalHour: null,
      });
    });

    it("leaves out the tag a link names that the graph lacks", async () => {
      expect.hasAssertions();

      const { index, service } = await build(
        [row("Lone", "2026-03-05T03:30:00.000Z")],
        [["Lone", "0199b1a0-0000-7000-8000-0000000000ff"]],
      );
      const [event] = await service.findEvents({}, null, { index });

      expect(event?.tags).toStrictEqual([]);
    });

    it("sorts the events by start, then name, then id", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        row("b", "2026-03-02T00:00:00Z"),
        row("c", "2026-03-01T00:00:00Z"),
        { ...row("a", "2026-03-02T00:00:00Z"), id: "z" },
        { ...row("a", "2026-03-02T00:00:00Z"), id: "y" },
      ]);
      const events = await service.findEvents({}, null, { index });

      expect(ids(events)).toStrictEqual(["c", "y", "z", "b"]);
    });

    it("keeps the events a compiled filter passes", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        row("Mars", "2026-03-01T00:00:00Z"),
        row("Venus", "2026-03-02T00:00:00Z"),
      ]);
      const events = await service.findEvents(
        {},
        {
          combinator: "and",
          groups: [],
          rules: [
            {
              negated: false,
              operator: "contains",
              path: ["text"],
              values: ["venus"],
            },
          ],
        },
        { index },
      );

      expect(ids(events)).toStrictEqual(["Venus"]);
    });

    it("bounds what it loads by the local days of the range", async () => {
      expect.hasAssertions();

      const { eventFind, index, linkFind, service } = await build([]);

      await service.findEvents(
        {
          dates: ["2026-03-01", "2026-03-09"],
        },
        null,
        { index },
      );

      const where = {
        endLocalDay: MoreThanOrEqual("2026-03-01"),
        startLocalDay: LessThanOrEqual("2026-03-09"),
      };

      expect(eventFind).toHaveBeenCalledExactlyOnceWith({ where });
      expect(linkFind).toHaveBeenCalledExactlyOnceWith({
        where: { calendarEvent: where },
      });
    });

    it("loads everything for an empty range", async () => {
      expect.hasAssertions();

      const { eventFind, index, linkFind, service } = await build([]);

      await service.findEvents({ dates: null }, null, { index });

      expect(eventFind).toHaveBeenCalledExactlyOnceWith({ where: {} });
      expect(linkFind).toHaveBeenCalledExactlyOnceWith({
        where: { calendarEvent: {} },
      });
    });

    it("reads each level's group keys onto the event", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        row("a", "2026-03-02T00:00:00Z"),
      ]);
      const [event] = await service.findEvents({}, null, {
        grouping: [{ field: "month", tags: [] }],
        index,
      });

      expect(event?.groups[0]?.[0]?.key).toBe("month_2026_03");
    });

    it("preserves full during_day keys for start and end time-key filters, and clips for during time keys", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        {
          ...row("late-march", "2026-03-31T12:00:00Z", "2026-04-02T12:00:00Z"),
          endLocalDay: "2026-04-02",
          startLocalDay: "2026-03-31",
        },
        {
          ...row("early-march", "2026-02-28T12:00:00Z", "2026-03-02T12:00:00Z"),
          endLocalDay: "2026-03-02",
          startLocalDay: "2026-02-28",
        },
      ]);
      const grouping = [{ field: "during_day", tags: [] }];
      const startEvents = await service.findEvents(
        { dates: ["2026-03-01", "2026-03-31"] },
        {
          combinator: "and",
          groups: [],
          rules: [
            {
              negated: false,
              operator: "is_any_of",
              path: [],
              values: ["month_2026_03"],
            },
          ],
        },
        { grouping, index },
      );
      const endEvents = await service.findEvents(
        { dates: ["2026-03-01", "2026-03-31"] },
        {
          combinator: "and",
          groups: [],
          rules: [
            {
              negated: false,
              operator: "is_any_of",
              path: [],
              values: ["end_month_2026_03"],
            },
          ],
        },
        { grouping, index },
      );
      const duringEvents = await service.findEvents(
        { dates: ["2026-03-01", "2026-03-31"] },
        {
          combinator: "and",
          groups: [],
          rules: [
            {
              negated: false,
              operator: "is_any_of",
              path: [],
              values: ["during_month_2026_03"],
            },
          ],
        },
        { grouping, index },
      );

      expect(ids(startEvents)).toStrictEqual(["late-march"]);
      expect(startEvents[0]?.groups[0]?.map(({ key }) => key)).toStrictEqual([
        "during_day_2026_03_31",
        "during_day_2026_04_01",
        "during_day_2026_04_02",
      ]);
      expect(ids(endEvents)).toStrictEqual(["early-march"]);
      expect(endEvents[0]?.groups[0]?.map(({ key }) => key)).toStrictEqual([
        "during_day_2026_02_28",
        "during_day_2026_03_01",
        "during_day_2026_03_02",
      ]);
      expect(ids(duringEvents)).toStrictEqual(["early-march", "late-march"]);
      expect(duringEvents[1]?.groups[0]?.map(({ key }) => key)).toStrictEqual([
        "during_day_2026_03_31",
      ]);
    });
  });

  describe("findFacets", () => {
    it("counts unfiltered facets in SQL without hydrating events", async () => {
      expect.hasAssertions();

      const { eventFind, index, linkQuery, service } = await build(
        [row("a", "2026-03-02T00:00:00Z")],
        [["a", MARS]],
      );
      const facets = await service.findFacets({}, null, index);

      expect(facets.map((facet) => facet.name)).toStrictEqual(["Planet"]);
      expect(
        facets[0]?.values.find((value) => value.id === MARS_KEY)?.count,
      ).toBe(1);
      expect(eventFind).not.toHaveBeenCalled();
      expect(linkQuery).toHaveBeenCalledTimes(1);
    });

    it("counts date-only facets in schema-qualified SQL for empty and matching date-between filters", async () => {
      expect.hasAssertions();

      const { eventFind, index, linkQuery, service } = await build([], [], [], {
        facetRows: [
          { count: "4", tagId: PLANET },
          { count: "2", tagId: MARS },
        ],
        schema: "caelundas",
      });
      const dates = ["2026-03-01", "2026-03-31"] as const;
      const facets = await service.findFacets(
        { dates },
        {
          combinator: "and",
          groups: [],
          rules: [
            {
              negated: false,
              operator: "between",
              path: ["date"],
              values: [...dates],
            },
          ],
        },
        index,
      );

      expect(
        facets[0]?.values.find((value) => value.id === MARS_KEY)?.count,
      ).toBe(2);
      expect(eventFind).not.toHaveBeenCalled();
      expect(linkQuery).toHaveBeenCalledWith(
        expect.stringContaining('"caelundas"."calendar_events"'),
        ["2026-03-01", "2026-03-31"],
      );

      await service.findFacets(
        { dates },
        { combinator: "and", groups: [], rules: [] },
        index,
      );

      expect(linkQuery).toHaveBeenCalledTimes(2);
    });

    it("falls back to findEvents when the filter carries non-date or compound constraints", async () => {
      expect.hasAssertions();

      const { eventFind, index, linkQuery, service } = await build(
        [
          row("Mars", "2026-03-02T00:00:00Z"),
          row("Venus", "2026-03-03T00:00:00Z"),
        ],
        [
          ["Mars", MARS],
          ["Venus", MARS],
        ],
      );
      const textFacets = await service.findFacets(
        { dates: ["2026-03-01", "2026-03-31"] },
        {
          combinator: "and",
          groups: [],
          rules: [
            {
              negated: false,
              operator: "contains",
              path: ["text"],
              values: ["mars"],
            },
          ],
        },
        index,
      );

      expect(
        textFacets[0]?.values.find((value) => value.id === MARS_KEY)?.count,
      ).toBe(1);
      expect(eventFind).toHaveBeenCalledTimes(1);
      expect(linkQuery).not.toHaveBeenCalled();

      // OR combinator and rules without range.dates also fall back to findEvents
      await service.findFacets(
        {},
        {
          combinator: "or",
          groups: [],
          rules: [],
        },
        index,
      );
      await service.findFacets(
        {},
        {
          combinator: "and",
          groups: [],
          rules: [
            {
              negated: false,
              operator: "between",
              path: ["date"],
              values: ["2026-03-01", "2026-03-31"],
            },
          ],
        },
        index,
      );

      expect(eventFind).toHaveBeenCalledTimes(3);
      expect(linkQuery).not.toHaveBeenCalled();
    });
  });

  describe("ordering", () => {
    it("orders events by the sort, ties in the order they came in", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        row("b", "2026-03-02T00:00:00Z"),
        row("a", "2026-03-03T00:00:00Z"),
      ]);
      const events = await service.findEvents({}, null, { index });

      expect(
        ids(
          service.orderEvents(
            events,
            [{ direction: "asc", key: "name" }],
            index,
          ),
        ),
      ).toStrictEqual(["a", "b"]);
    });
  });
});
