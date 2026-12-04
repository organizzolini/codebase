import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import moment from "moment-timezone";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarEvent,
  CalendarEventFact,
  CalendarEventTag,
  Filter,
  Group,
  Measure,
  TagTree,
} from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FactsService } from "./facts.service";

import type { DeepMocked } from "@golevelup/ts-vitest";
import type { Provider } from "@nestjs/common";
import type { Repository } from "typeorm";

const DAY = "2026-03-01";
const ROOT = "root";
const TAG = "tag";

/** Two events that day, both carrying the tag: an instant and a span of 90 minutes. */
const EVENTS = [
  {
    end: moment.utc("2026-03-01T10:00:00Z"),
    id: "instant",
    start: moment.utc("2026-03-01T10:00:00Z"),
    startLocalDay: DAY,
  },
  {
    end: moment.utc("2026-03-01T13:30:00Z"),
    id: "span",
    start: moment.utc("2026-03-01T12:00:00Z"),
    startLocalDay: DAY,
  },
] as CalendarEvent[];

/** The repositories the service reads and writes, holding no filter or fact yet. */
function build(): {
  facts: DeepMocked<Repository<CalendarEventFact>>;
  filters: DeepMocked<Repository<Filter>>;
  providers: Provider[];
} {
  const stored: Filter[] = [];
  const filters = createMock<Repository<Filter>>({
    findBy: vi.fn<Repository<Filter>["findBy"]>().mockResolvedValue(stored),
    insert: vi
      .fn<Repository<Filter>["insert"]>()
      .mockImplementation(async (rows) => {
        stored.push(
          ...[rows].flat().map(
            (row) =>
              ({
                ...row,
                id: `filter-${String(row.period)}`,
              }) as Filter,
          ),
        );

        return createMock();
      }),
  });
  const facts = createMock<Repository<CalendarEventFact>>({
    find: vi.fn<Repository<CalendarEventFact>["find"]>().mockResolvedValue([]),
  });
  const links = [
    { calendarEventId: "instant", tagId: TAG },
    { calendarEventId: "span", tagId: TAG },
  ] as CalendarEventTag[];
  const trees = [
    { ancestorId: TAG, descendantId: TAG },
    { ancestorId: ROOT, descendantId: TAG },
  ] as TagTree[];
  const measures = [
    "events",
    "perfective-events",
    "progressive-events",
    "duration",
  ];
  const providers = [
    {
      provide: getRepositoryToken(CalendarEvent),
      useValue: createMock<Repository<CalendarEvent>>({
        find: vi
          .fn<Repository<CalendarEvent>["find"]>()
          .mockResolvedValue(EVENTS),
      }),
    },
    {
      provide: getRepositoryToken(CalendarEventTag),
      useValue: createMock<Repository<CalendarEventTag>>({
        find: vi
          .fn<Repository<CalendarEventTag>["find"]>()
          .mockResolvedValue(links),
      }),
    },
    {
      provide: getRepositoryToken(TagTree),
      useValue: createMock<Repository<TagTree>>({
        find: vi.fn<Repository<TagTree>["find"]>().mockResolvedValue(trees),
      }),
    },
    { provide: getRepositoryToken(Filter), useValue: filters },
    {
      provide: getRepositoryToken(Group),
      useValue: createMock<Repository<Group>>({
        findOneByOrFail: vi
          .fn<Repository<Group>["findOneByOrFail"]>()
          .mockResolvedValueOnce({ id: "day" } as Group)
          .mockResolvedValueOnce({ id: "tag" } as Group),
      }),
    },
    {
      provide: getRepositoryToken(Measure),
      useValue: createMock<Repository<Measure>>({
        findBy: vi
          .fn<Repository<Measure>["findBy"]>()
          .mockResolvedValue(
            measures.map((slug) => ({ id: `${slug}-id`, slug }) as Measure),
          ),
      }),
    },
    { provide: getRepositoryToken(CalendarEventFact), useValue: facts },
  ];

  return { facts, filters, providers };
}

describe(FactsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FactsService, {
      providers: build().providers,
    });

    expect(instance).toBeInstanceOf(FactsService);
  });

  it("adds the day filter, then one filter for the tag and its ancestor", async () => {
    const { filters, providers } = build();
    const { instance } = await buildTestingModule(FactsService, { providers });

    await instance.refresh();

    expect(filters.insert).toHaveBeenNthCalledWith(1, [
      { groupId: "day", period: DAY },
    ]);
    expect(filters.insert).toHaveBeenNthCalledWith(2, [
      expect.objectContaining({ groupId: "tag", tagId: TAG }),
      expect.objectContaining({ groupId: "tag", tagId: ROOT }),
    ]);
  });

  it("measures the day's events: a count, the minutes, and the kinds", async () => {
    const { facts, providers } = build();
    const { instance } = await buildTestingModule(FactsService, { providers });

    await instance.refresh();

    expect(facts.upsert).toHaveBeenCalledWith(
      expect.arrayContaining([
        { filterId: `filter-${DAY}`, measureId: "events-id", measurement: 2 },
        {
          filterId: `filter-${DAY}`,
          measureId: "perfective-events-id",
          measurement: 1,
        },
        {
          filterId: `filter-${DAY}`,
          measureId: "progressive-events-id",
          measurement: 1,
        },
        {
          filterId: `filter-${DAY}`,
          measureId: "duration-id",
          measurement: 90,
        },
      ]),
      ["filterId", "measureId"],
    );
    expect(facts.remove).not.toHaveBeenCalled();
  });
});
