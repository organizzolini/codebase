import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createCalendarEventRow,
  createCalendarEventTagRow,
} from "../../../testing/calendar-event-rows";
import { createTags } from "../../../testing/tags/tag-index";
import { EventFilterSqlService } from "../filtering/modules/event-filter-sql/event-filter-sql.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventsService } from "./events.service";
import { SortingService } from "./modules/sorting/sorting.service";

import type { MatchedEvents } from "./events.types";
import type { Repository } from "typeorm";

const MARS = "0199b1a0-0000-7000-8000-000000000001";
const PLANET = "0199b1a0-0000-7000-8000-000000000002";
const MATCHED: MatchedEvents = {
  narrowed: true,
  parameters: ["2026-03-01"],
  sql: "select matched",
};

/** The SQL runner, its rows untyped. */
type Query = (
  sql: string,
  parameters?: readonly unknown[],
) => Promise<object[]>;

/** Builds the service over the given events and links, its SQL answered in turn. */
async function build(
  answers: readonly object[][] = [],
  stored: Readonly<{ events?: string[]; links?: [string, string][] }> = {},
): Promise<{
  eventFind: ReturnType<typeof vi.fn<Repository<CalendarEvent>["find"]>>;
  index: Awaited<ReturnType<typeof createTags>>["index"];
  query: ReturnType<typeof vi.fn<Query>>;
  service: EventsService;
}> {
  const { index, service: tags } = await createTags([
    {
      children: [{ id: MARS, key: "planet_mars", name: "Mars" }],
      id: PLANET,
      key: "planet",
      name: "Planet",
    },
  ]);
  const eventFind = vi
    .fn<Repository<CalendarEvent>["find"]>()
    .mockResolvedValue(
      (stored.events ?? []).map((id) =>
        createCalendarEventRow({
          end: "2026-03-01T01:30:00.000Z",
          id,
          start: "2026-03-01T00:00:00.000Z",
        }),
      ),
    );
  const linkFind = vi
    .fn<Repository<CalendarEventTag>["find"]>()
    .mockResolvedValue(
      (stored.links ?? []).map(([event, tag]) =>
        createCalendarEventTagRow(event, tag),
      ),
    );
  const { instance } = await buildTestingModule(EventsService, {
    providers: [
      NaturalOrderService,
      SortingService,
      { provide: TagsService, useValue: tags },
      {
        provide: EventFilterSqlService,
        useValue: { compile: () => null },
      },
      {
        provide: getRepositoryToken(CalendarEvent),
        useValue: { find: eventFind },
      },
      {
        provide: getRepositoryToken(CalendarEventTag),
        useValue: { find: linkFind },
      },
    ],
  });
  const query = vi.fn<Query>().mockResolvedValue([]);

  for (const answer of answers) {
    query.mockResolvedValueOnce(answer);
  }

  vi.spyOn(instance, "query").mockImplementation(query);

  return { eventFind, index, query, service: instance };
}

describe(EventsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventsService, {
      providers: [
        NaturalOrderService,
        SortingService,
        { provide: TagsService, useValue: {} },
        { provide: EventFilterSqlService, useValue: {} },
        { provide: getRepositoryToken(CalendarEvent), useValue: {} },
        { provide: getRepositoryToken(CalendarEventTag), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(EventsService);
  });

  describe("match", () => {
    it("bounds the events by the local days, when a range is given", async () => {
      expect.hasAssertions();

      const { index, service } = await build();

      expect(
        service.match(["2026-03-01", "2026-03-31"], null, index),
      ).toMatchObject({
        narrowed: true,
        parameters: ["2026-03-01", "2026-03-31"],
      });

      const all = service.match(null, null, index);

      expect(all).toMatchObject({ narrowed: false, parameters: [] });
      expect(all.sql).not.toContain(" where ");
    });
  });

  describe("describeMatched", () => {
    it("reads the count, the days and the zone of the first in order", async () => {
      expect.hasAssertions();

      const { index, query, service } = await build([
        [{ count: "2", first_day: "2026-03-01", last_day: "2026-03-02" }],
        [{ name: "Watch" }],
        [{ timezone: "America/New_York" }],
      ]);

      await expect(
        service.describeMatched(MATCHED, {
          index,
          sort: [{ direction: "asc", key: "name" }],
        }),
      ).resolves.toStrictEqual({
        count: 2,
        days: ["2026-03-01", "2026-03-02"],
        timezone: "America/New_York",
      });
      expect(query).toHaveBeenLastCalledWith(
        expect.stringContaining(
          "order by coalesce(s0.place, 9007199254740991) asc, m.start, m.name, m.id",
        ),
        MATCHED.parameters,
      );
    });

    it("describes no events with no days or zone", async () => {
      expect.hasAssertions();

      const { index, service } = await build();

      await expect(
        service.describeMatched(MATCHED, { index, sort: [] }),
      ).resolves.toStrictEqual({ count: 0, days: null, timezone: undefined });
    });
  });

  describe("findPageIds", () => {
    it("cuts the page in SQL, its limit and offset bound last", async () => {
      expect.hasAssertions();

      const { index, query, service } = await build([[{ id: "a" }]]);

      await expect(
        service.findPageIds(MATCHED, { index, limit: 5, offset: 10, sort: [] }),
      ).resolves.toStrictEqual(["a"]);
      expect(query).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining("limit $2::bigint offset $3::bigint"),
        ["2026-03-01", 5, 10],
      );
    });
  });

  describe("findPrimaryTimezone", () => {
    it("is the busiest zone, or undefined with no event", async () => {
      expect.hasAssertions();

      const { service } = await build([[{ timezone: "UTC" }]]);

      await expect(service.findPrimaryTimezone()).resolves.toBe("UTC");
      await expect(service.findPrimaryTimezone()).resolves.toBeUndefined();
    });
  });

  describe("findRecords", () => {
    it("loads the events in the order of the ids, with their tags and ancestors", async () => {
      expect.hasAssertions();

      const { index, service } = await build([], {
        events: ["a", "b"],
        links: [
          ["b", MARS],
          ["b", "unknown"],
        ],
      });
      const records = await service.findRecords(["b", "gone", "a"], index);

      expect(records.map(({ id }) => id)).toStrictEqual(["b", "a"]);
      expect(records[0]).toMatchObject({
        durationMinutes: 90,
        tags: [{ id: "planet_mars", name: "Mars" }],
      });
      expect(records[1]?.tags).toStrictEqual([]);
    });

    it("loads nothing for no ids", async () => {
      expect.hasAssertions();

      const { eventFind, index, service } = await build();

      await expect(service.findRecords([], index)).resolves.toStrictEqual([]);
      expect(eventFind).not.toHaveBeenCalled();
    });
  });

  describe("findFacets", () => {
    it("counts in SQL, narrowed to the matched events only when they are narrowed", async () => {
      expect.hasAssertions();

      const { index, query, service } = await build([
        [{ count: "3", tag_id: MARS }],
      ]);
      const facets = await service.findFacets(
        ["2026-03-01", "2026-03-31"],
        null,
        index,
      );

      expect(facets).toStrictEqual(
        expect.arrayContaining([expect.objectContaining({ name: "Planet" })]),
      );
      expect(query).toHaveBeenLastCalledWith(
        expect.stringContaining("in (select m.id from matched m)"),
        ["2026-03-01", "2026-03-31"],
      );

      await service.findFacets(null, null, index);

      expect(query).toHaveBeenLastCalledWith(
        expect.not.stringContaining("in (select m.id from matched m)"),
        [],
      );
    });
  });

  describe("rankFacets", () => {
    it("lists every tag root with no counts", async () => {
      expect.hasAssertions();

      const { index, service } = await build();

      expect(service.rankFacets(index)).toMatchObject([{ name: "Planet" }]);
    });
  });
});
