import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { CalendarEvent, CalendarEventAttribute } from "@codebase/caelundas-db";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributes } from "../../../testing/attributes/attribute-index";
import {
  createCalendarEventAttributeRow,
  createCalendarEventRow,
} from "../../../testing/calendar-event-rows";
import { NaturalOrderService } from "../attributes/modules/natural-order/natural-order.service";

import { EventsService } from "./events.service";
import { EventsQueryService } from "./modules/events-query/events-query.service";

import type { AttributeSpec } from "../../../testing/attributes/attribute-index";
import type { EventsStatement } from "./modules/events-query/events-query.types";
import type { Repository } from "typeorm";

const QUERY_ANALYTICAL = vi
  .fn<() => Promise<unknown[]>>()
  .mockResolvedValue([]);
const MARS = "0199b1a0-0000-7000-8000-000000000001";
const PLANET = "0199b1a0-0000-7000-8000-000000000002";
const COMPILE_ATTRIBUTE_COUNTS = vi.fn<
  EventsQueryService["compileAttributeCounts"]
>(async () => {
  await Promise.resolve();

  return {
    parameters: ["2026-03-01"],
    sort: ["attribute_id"],
    sql: "select facets",
  };
});

/** The SQL runner, its rows untyped. */
type Query = (statement: EventsStatement) => Promise<object[]>;

/** Builds the service over the given events and links, its SQL answered in turn. */
async function build(
  answers: readonly object[][] = [],
  stored: Readonly<{ events?: string[]; links?: [string, string][] }> = {},
  roots: readonly AttributeSpec[] = [
    {
      children: [{ id: MARS, key: "body-mars", name: "Mars" }],
      id: PLANET,
      key: "body",
      name: "Body",
    },
  ],
): Promise<{
  eventFind: ReturnType<typeof vi.fn<Repository<CalendarEvent>["find"]>>;
  index: Awaited<ReturnType<typeof createAttributes>>["index"];
  query: ReturnType<typeof vi.fn<Query>>;
  service: EventsService;
}> {
  const { index } = await createAttributes(roots);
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
    .fn<Repository<CalendarEventAttribute>["find"]>()
    .mockResolvedValue(
      (stored.links ?? []).map(([event, attribute]) =>
        createCalendarEventAttributeRow(event, attribute),
      ),
    );
  const { instance } = await buildTestingModule(EventsService, {
    providers: [
      NaturalOrderService,
      {
        provide: AnalyticalIngestService,
        useValue: { query: QUERY_ANALYTICAL },
      },
      {
        provide: EventsQueryService,
        useValue: { compileAttributeCounts: COMPILE_ATTRIBUTE_COUNTS },
      },
      {
        provide: getRepositoryToken(CalendarEvent),
        useValue: { find: eventFind },
      },
      {
        provide: getRepositoryToken(CalendarEventAttribute),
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
        {
          provide: AnalyticalIngestService,
          useValue: { query: QUERY_ANALYTICAL },
        },
        { provide: EventsQueryService, useValue: {} },
        { provide: getRepositoryToken(CalendarEvent), useValue: {} },
        { provide: getRepositoryToken(CalendarEventAttribute), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(EventsService);
  });

  describe("findRecords", () => {
    it("loads the events in the order of the ids, with their attributes", async () => {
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
        attributes: [
          {
            depth: 1,
            id: "body-mars",
            name: "Mars",
            names: ["Body", "Mars"],
            path: "body_mars",
          },
        ],
        durationMinutes: 90,
      });
      expect(records[1]?.attributes).toStrictEqual([]);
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

  describe("countAttributes", () => {
    it("counts each attribute's events through the compiler", async () => {
      expect.hasAssertions();

      const { index, query, service } = await build([
        [{ attribute_id: MARS, count: "3" }],
      ]);

      await expect(
        service.countAttributes(["2026-03-01", "2026-03-31"], null, index),
      ).resolves.toStrictEqual(new Map([[MARS, 3]]));
      expect(COMPILE_ATTRIBUTE_COUNTS).toHaveBeenCalledWith({
        dates: ["2026-03-01", "2026-03-31"],
        filter: null,
        index,
      });
      expect(query).toHaveBeenCalledExactlyOnceWith({
        parameters: ["2026-03-01"],
        sort: ["attribute_id"],
        sql: "select facets",
      });
    });
  });

  describe("query", () => {
    it("runs the statement on two threads", async () => {
      expect.hasAssertions();

      const dataSource = {};
      const { instance } = await buildTestingModule(EventsService, {
        providers: [
          NaturalOrderService,
          {
            provide: AnalyticalIngestService,
            useValue: { query: QUERY_ANALYTICAL },
          },
          { provide: EventsQueryService, useValue: {} },
          {
            provide: getRepositoryToken(CalendarEvent),
            useValue: { manager: { dataSource } },
          },
          { provide: getRepositoryToken(CalendarEventAttribute), useValue: {} },
        ],
      });

      await instance.query({
        parameters: ["a"],
        sort: ["id"],
        sql: "select $1",
      });

      expect(QUERY_ANALYTICAL).toHaveBeenCalledExactlyOnceWith(
        dataSource,
        { sort: ["id"], sql: "select $1", threads: 2 },
        ["a"],
      );
    });
  });
});
