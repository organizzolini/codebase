import { getRepositoryToken } from "@nestjs/typeorm";
import { LessThanOrEqual, MoreThanOrEqual } from "typeorm";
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
import { EventFilterNumbersService } from "../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/event-filter-values/event-filter-values.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupingLabelsService } from "../grouping/modules/grouping-labels/grouping-labels.service";
import { GroupingPeriodsService } from "../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "../grouping/modules/grouping-tree/grouping-tree.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventsService } from "./events.service";
import { SortingOrderService } from "./modules/sorting/modules/sorting-order/sorting-order.service";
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
): Promise<{
  eventFind: ReturnType<typeof vi.fn<Repository<CalendarEvent>["find"]>>;
  index: Awaited<ReturnType<typeof createTags>>["index"];
  linkFind: ReturnType<typeof vi.fn<Repository<CalendarEventTag>["find"]>>;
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
  const eventBuilder = createFakeQueryBuilder([], raw);
  const eventFind = vi
    .fn<Repository<CalendarEvent>["find"]>()
    .mockResolvedValue(rows.map((row) => createCalendarEventRow(row)));
  const linkFind = vi
    .fn<Repository<CalendarEventTag>["find"]>()
    .mockResolvedValue(
      linked.map(([event, tag]) => createCalendarEventTagRow(event, tag)),
    );
  const { instance } = await buildTestingModule(EventsService, {
    providers: [
      EventFilterCalendarFieldsService,
      EventFilterNumbersService,
      EventFilterValuesService,
      FilteringService,
      GroupingLabelsService,
      GroupingPeriodsService,
      GroupingTreeService,
      NaturalOrderService,
      GroupingService,
      SortingOrderService,
      SortingService,
      { provide: TagsService, useValue: tags },
      {
        provide: getRepositoryToken(CalendarEvent),
        useValue: { createQueryBuilder: () => eventBuilder, find: eventFind },
      },
      {
        provide: getRepositoryToken(CalendarEventTag),
        useValue: { find: linkFind },
      },
    ],
  });

  return { eventFind, index, linkFind, service: instance };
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
        temporality: "Duration",
        timezone: "America/New_York",
      });
      expect(event?.tags).toStrictEqual([
        {
          depth: 1,
          id: MARS_KEY,
          name: "Mars",
          path: "Planet / Mars",
          slug: "mars",
        },
      ]);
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

    it("sorts the events by start, then name, then id, and reads an instant", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        row("b", "2026-03-02T00:00:00Z"),
        row("c", "2026-03-01T00:00:00Z"),
        { ...row("a", "2026-03-02T00:00:00Z"), id: "z" },
        { ...row("a", "2026-03-02T00:00:00Z"), id: "y" },
      ]);
      const events = await service.findEvents({}, null, { index });

      expect(ids(events)).toStrictEqual(["c", "y", "z", "b"]);
      expect(events[0]?.temporality).toBe("Instant");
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
              operator: "has_any_of",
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
              operator: "has_any_of",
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
              operator: "has_any_of",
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
    it("counts the events in the range beneath every tag root", async () => {
      expect.hasAssertions();

      const { index, service } = await build(
        [row("a", "2026-03-02T00:00:00Z")],
        [["a", MARS]],
      );
      const facets = await service.findFacets({}, null, index);

      expect(facets.map((facet) => facet.name)).toStrictEqual(["Planet"]);
      expect(
        facets[0]?.values.find((value) => value.id === MARS_KEY)?.count,
      ).toBe(1);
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

    it("reads the events in the sort's order with their group tree, and no tree when asked not to", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        row("b", "2026-03-02T00:00:00Z"),
        row("a", "2026-03-03T00:00:00Z"),
      ]);
      const options = {
        grouping: { levels: [{ field: "month" }] },
        index,
        sort: [{ direction: "desc" as const, key: "name" as const }],
      };
      const grouped = await service.readOrdered({}, null, {
        ...options,
        withGroups: true,
      });

      expect(ids(grouped.events)).toStrictEqual(["b", "a"]);
      expect(grouped.groups.map(({ key }) => key)).toStrictEqual([
        "month_2026_03",
      ]);
      expect(ids(grouped.groups[0]?.events ?? [])).toStrictEqual(["b", "a"]);

      const flat = await service.readOrdered({}, null, {
        ...options,
        withGroups: false,
      });

      expect(ids(flat.events)).toStrictEqual(["b", "a"]);
      expect(flat.groups).toStrictEqual([]);
    });

    it("finds no groups for no grouping", async () => {
      expect.hasAssertions();

      const { index, service } = await build([]);

      expect(service.orderGroups([], [], { index })).toStrictEqual([]);
    });
  });
});
