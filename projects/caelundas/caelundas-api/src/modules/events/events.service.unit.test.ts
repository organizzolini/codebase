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
import { createTags } from "../../../testing/tag-index";
import { FilteringService } from "../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/predicates/event-filter-calendar-fields.service";
import { EventFilterNumbersService } from "../filtering/modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/values/event-filter-values.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupingLabelsService } from "../grouping/modules/labels/grouping-labels.service";
import { GroupingTreeService } from "../grouping/modules/tree/grouping-tree.service";
import { SortingOrderService } from "../sorting/modules/order/sorting-order.service";
import { SortingService } from "../sorting/sorting.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventsService } from "./events.service";

import type { CalendarEventRowFields } from "../../../testing/calendar-event-rows";
import type { EventRecord } from "./events.types";
import type { Repository } from "typeorm";

const MARS = "0199b1a0-0000-7000-8000-000000000001";
const PLANET = "0199b1a0-0000-7000-8000-000000000002";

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
      children: [{ id: MARS, name: "Mars" }],
      id: PLANET,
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
          id: MARS,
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

      expect(event?.groups[0]?.[0]?.key).toBe("2026-03");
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
      expect(facets[0]?.values.find((value) => value.id === MARS)?.count).toBe(
        1,
      );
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

    it("finds the groups as a tree ordered by the sort, counting each group's events", async () => {
      expect.hasAssertions();

      const { index, service } = await build([
        row("a", "2026-03-02T00:00:00Z"),
        row("b", "2026-04-03T00:00:00Z"),
        row("c", "2026-04-04T00:00:00Z"),
      ]);
      const groups = await service.findGroups({}, null, {
        grouping: [{ field: "month", tags: [] }],
        index,
        sort: [{ direction: "desc", key: "count" }],
      });

      expect(groups.map(({ count, key }) => [key, count])).toStrictEqual([
        ["2026-04", 2],
        ["2026-03", 1],
      ]);
    });

    it("finds no groups, and reads nothing, for no grouping", async () => {
      expect.hasAssertions();

      const { eventFind, index, service } = await build([]);

      await expect(
        service.findGroups({}, null, { grouping: [], index, sort: [] }),
      ).resolves.toStrictEqual([]);
      expect(eventFind).not.toHaveBeenCalled();
      expect(service.orderGroups([], [], { index })).toStrictEqual([]);
    });
  });

  describe("the order of a facet's values", () => {
    /** The paths of the tags a root lists, from tags written as ranked levels such as `1:Mars / 2:Retrograde`. */
    const order = async (...tags: string[]): Promise<string[]> => {
      const plain = (tag: string): string =>
        tag
          .split(" / ")
          .map((level) => level.slice(level.indexOf(":") + 1))
          .join(" / ");

      query.mockResolvedValueOnce([
        {
          count: "0",
          depth: "0",
          id: "root",
          name: "Root",
          path_below_root: "",
          root_id: "root",
          slug: "root",
          tag_rank: "0:Root",
        },
        ...tags.map((tag, index) => ({
          count: "0",
          depth: String(tag.split(" / ").length),
          id: `tag-${index}`,
          name: `Tag ${index}`,
          path_below_root: plain(tag),
          root_id: "root",
          slug: `tag-${index}`,
          tag_rank: `0:Root / ${tag}`,
        })),
      ]);

      const [facet] = await service.findFacets();

      return (facet?.values ?? []).map(({ path }) => path);
    };

    it("counts digits as numbers", async () => {
      expect.hasAssertions();

      await expect(
        order("0:Harmonic 10", "0:Harmonic 2", "0:Harmonic 1"),
      ).resolves.toStrictEqual(["Harmonic 1", "Harmonic 2", "Harmonic 10"]);
    });

    it("keeps a parent before the names beneath it, and them together", async () => {
      expect.hasAssertions();

      await expect(
        order("0:A / 0:Harmonic 10", "0:A", "0:A / 0:Harmonic 2"),
      ).resolves.toStrictEqual(["A", "A / Harmonic 2", "A / Harmonic 10"]);
    });

    it("puts siblings in their rank before their names", async () => {
      expect.hasAssertions();

      await expect(
        order("2:Apple", "1:Zebra", "3:Mango"),
      ).resolves.toStrictEqual(["Zebra", "Apple", "Mango"]);
    });

    it("keeps a parent's rank over its children's", async () => {
      expect.hasAssertions();

      await expect(order("1:B / 1:x", "2:A / 1:x")).resolves.toStrictEqual([
        "B / x",
        "A / x",
      ]);
    });

    it("keeps equal paths in the order they were read", async () => {
      expect.hasAssertions();

      await expect(order("0:Mars", "0:Mars")).resolves.toStrictEqual([
        "Mars",
        "Mars",
      ]);
    });
  });
});
