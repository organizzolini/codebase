import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";
import { queryAnalytical } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createCalendarEventRow,
  createCalendarEventTagRow,
} from "../../../testing/calendar-event-rows";
import { createTags } from "../../../testing/tags/tag-index";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventsService } from "./events.service";
import { EventsQueryService } from "./modules/events-query/events-query.service";

import type { DateRange } from "../filtering/filtering.types";
import type { EventsStatement } from "./modules/events-query/events-query.types";
import type { Repository } from "typeorm";

vi.mock("@codebase/persistence", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  queryAnalytical: vi.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
}));

const MARS = "0199b1a0-0000-7000-8000-000000000001";
const PLANET = "0199b1a0-0000-7000-8000-000000000002";
const COMPILE_FACETS = vi.fn<EventsQueryService["compileFacets"]>(() => ({
  parameters: ["2026-03-01"],
  sql: "select facets",
}));

/** The SQL runner, its rows untyped. */
type Query = (
  statement: EventsStatement,
  dates: DateRange | null,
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
      { provide: TagsService, useValue: tags },
      {
        provide: EventsQueryService,
        useValue: { compileFacets: COMPILE_FACETS },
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
        { provide: TagsService, useValue: {} },
        { provide: EventsQueryService, useValue: {} },
        { provide: getRepositoryToken(CalendarEvent), useValue: {} },
        { provide: getRepositoryToken(CalendarEventTag), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(EventsService);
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

    it("answers an open edge as null, with no day, hour or length", async () => {
      expect.hasAssertions();

      const { eventFind, index, service } = await build();
      eventFind.mockResolvedValue([
        createCalendarEventRow({
          end: "infinity",
          id: "both",
          start: "-infinity",
          startLocalHour: null,
        }),
        createCalendarEventRow({
          end: "infinity",
          id: "end",
          start: "2026-03-01T04:00:00.000Z",
        }),
      ]);

      await expect(
        service.findRecords(["both", "end"], index),
      ).resolves.toMatchObject([
        {
          durationMinutes: null,
          end: null,
          start: null,
          startLocalDay: null,
          startLocalHour: null,
        },
        {
          durationMinutes: null,
          end: null,
          start: new Date("2026-03-01T04:00:00.000Z"),
          startLocalDay: "2026-03-01",
          startLocalHour: 4,
        },
      ]);
    });

    it("loads nothing for no ids", async () => {
      expect.hasAssertions();

      const { eventFind, index, service } = await build();

      await expect(service.findRecords([], index)).resolves.toStrictEqual([]);
      expect(eventFind).not.toHaveBeenCalled();
    });
  });

  describe("findFacets", () => {
    it("counts each tag's events through the compiler", async () => {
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
      expect(COMPILE_FACETS).toHaveBeenCalledWith(
        ["2026-03-01", "2026-03-31"],
        null,
        index,
      );
      expect(query).toHaveBeenCalledExactlyOnceWith(
        { parameters: ["2026-03-01"], sql: "select facets" },
        ["2026-03-01", "2026-03-31"],
      );
    });
  });

  describe("query", () => {
    it.each([
      { dates: ["2030-01-01", "2039-12-31"], threads: 4 },
      { dates: ["2030-01-01", "2040-01-01"], threads: 2 },
      { dates: ["0900-01-01", "2100-12-31"], threads: 2 },
      { dates: null, threads: 2 },
    ] as const)(
      "runs $dates on $threads threads",
      async ({ dates, threads }) => {
        expect.hasAssertions();

        vi.mocked(queryAnalytical).mockClear();

        const dataSource = {};
        const { instance } = await buildTestingModule(EventsService, {
          providers: [
            NaturalOrderService,
            { provide: TagsService, useValue: {} },
            { provide: EventsQueryService, useValue: {} },
            {
              provide: getRepositoryToken(CalendarEvent),
              useValue: { manager: { dataSource } },
            },
            { provide: getRepositoryToken(CalendarEventTag), useValue: {} },
          ],
        });

        await instance.query({ parameters: ["a"], sql: "select $1" }, dates);

        expect(queryAnalytical).toHaveBeenCalledExactlyOnceWith(
          dataSource,
          { sql: "select $1", threads },
          ["a"],
        );
      },
    );
  });

  describe("rankFacets", () => {
    it("lists every tag root with no counts", async () => {
      expect.hasAssertions();

      const { index, service } = await build();

      expect(service.rankFacets(index)).toMatchObject([{ name: "Planet" }]);
    });
  });
});
