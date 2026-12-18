import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../testing/metrics/metric-catalog";
import { createTags } from "../../../testing/tags/tag-index";
import { EventsService } from "../events/events.service";
import { FilteringService } from "../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterNumbersService } from "../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/event-filter-values/event-filter-values.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { GroupingLabelsService } from "../grouping/modules/grouping-labels/grouping-labels.service";
import { GroupingPeriodsService } from "../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "../grouping/modules/grouping-tree/grouping-tree.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { MetricsService } from "./metrics.service";
import { FactsService } from "./modules/facts/facts.service";
import { MeasuresService } from "./modules/measures/measures.service";
import { MeasureRegistryService } from "./modules/measures/modules/measure-registry/measure-registry.service";
import { MetricsRowsService } from "./modules/metrics-rows/metrics-rows.service";
import { MetricsTreeService } from "./modules/metrics-tree/metrics-tree.service";

import type { EventRecord } from "../events/events.types";
import type { EventFilterGroup } from "../filtering/filtering.types";
import type { MetricsQuery } from "./metrics.types";

const MARS = "0199b1a0-0000-7000-8000-000000000001";
const PLANET = "0199b1a0-0000-7000-8000-000000000002";

/** The days March shows, as the date rule of a filter. */
const MARCH: EventFilterGroup = {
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
};

/** The days between two dates, as the date rule of a filter. */
function between(first: string, last: string): EventFilterGroup {
  return {
    combinator: "and",
    groups: [],
    rules: [
      {
        negated: false,
        operator: "between",
        path: ["date"],
        values: [first, last],
      },
    ],
  };
}

const sanitizeFilter = vi.fn<(filter: unknown, index: unknown) => unknown>();
const sanitizeGrouping = vi.fn<(index: unknown, levels: unknown) => unknown>();

/** The service over events the fake events service answers, and the real services beside it. */
async function build(
  found: readonly EventRecord[],
  timezone: null | string = "Europe/London",
): Promise<{
  findEvents: ReturnType<typeof vi.fn>;
  query: (rest?: Partial<MetricsQuery>) => MetricsQuery;
  service: MetricsService;
}> {
  const { index, service: tags } = await createTags([
    {
      children: [{ id: MARS, key: "planet_mars", name: "Mars" }],
      id: PLANET,
      key: "planet",
      name: "Planet",
    },
  ]);
  const measures = createMeasuresService();

  vi.spyOn(measures, "getCatalog").mockResolvedValue(createSeedCatalog());

  const findEvents = vi
    .fn<(...parameters: unknown[]) => Promise<EventRecord[]>>()
    .mockResolvedValue([...found]);
  const { instance } = await buildTestingModule(MetricsService, {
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
      MetricsRowsService,
      MetricsTreeService,
      { provide: TagsService, useValue: tags },
      { provide: FilterableService, useValue: { sanitize: sanitizeFilter } },
      { provide: GroupableService, useValue: { sanitize: sanitizeGrouping } },
      {
        provide: EventsService,
        useValue: {
          describeDataset: vi
            .fn<() => Promise<unknown>>()
            .mockResolvedValue(
              timezone === null
                ? null
                : { count: 1, end: new Date(), start: new Date(), timezone },
            ),
          findEvents,
        },
      },
      {
        provide: FactsService,
        useValue: {
          canMeasure: vi.fn<() => boolean>().mockReturnValue(false),
          measure: vi.fn<() => Promise<unknown>>(),
          readField: vi.fn<() => undefined>().mockReturnValue(undefined),
        },
      },
      {
        provide: MeasuresService,
        useValue: measures,
      },
      MeasureRegistryService,
    ],
  });

  return {
    findEvents,
    query: (rest = {}) => ({
      compareToPrevious: false,
      filter: MARCH,
      grouping: [],
      index,
      metrics: ["events"],
      tagRoot: null,
      ...rest,
    }),
    service: instance,
  };
}

/** An event of one hour on a March day, carrying the tags. */
function event(id: string, day: string, ...tagIds: string[]): EventRecord {
  return createEventRecord({
    allTagIds: new Set(tagIds),
    directTagIds: tagIds,
    durationMinutes: 60,
    end: new Date(`2026-03-${day}T01:00:00Z`),
    endLocalDay: `2026-03-${day}`,
    id,
    start: new Date(`2026-03-${day}T00:00:00Z`),
    startLocalDay: `2026-03-${day}`,
    temporality: "Duration",
  });
}

describe(MetricsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MetricsService, {
      providers: [
        { provide: EventsService, useValue: {} },
        { provide: FactsService, useValue: {} },
        { provide: FilterableService, useValue: {} },
        { provide: FilteringService, useValue: {} },
        { provide: GroupableService, useValue: {} },
        { provide: GroupingService, useValue: {} },
        { provide: GroupingLabelsService, useValue: {} },
        { provide: MeasuresService, useValue: {} },
        MeasureRegistryService,
        { provide: TagsService, useValue: {} },
        { provide: MetricsRowsService, useValue: {} },
        { provide: MetricsTreeService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MetricsService);
  });

  it("measures the whole set with no grouping", async () => {
    expect.hasAssertions();

    const { query, service } = await build([
      event("a", "02"),
      event("b", "03"),
    ]);

    await expect(
      service.findMetrics(query({ metrics: ["events", "duration"] })),
    ).resolves.toStrictEqual({
      groups: [],
      timezone: "Europe/London",
      total: [
        { metric: "events", previous: null, value: 2 },
        { metric: "duration", previous: null, value: 120 },
      ],
    });
  });

  it("reads zero counts and a zone of UTC from an empty dataset", async () => {
    expect.hasAssertions();

    const { query, service } = await build([], null);
    const result = await service.findMetrics(query());

    expect(result.timezone).toBe("UTC");
    expect(result.total).toStrictEqual([
      { metric: "events", previous: null, value: 0 },
    ]);
  });

  it("measures each group of the grouping, an event in every group it has a key for", async () => {
    expect.hasAssertions();

    const first = event("a", "02");
    const second = event("b", "03");
    const { findEvents, query, service } = await build([first, second]);
    const grouping = [{ field: "day", tags: [] }];

    // The service reads the keys through the events service, which annotates them.
    first.groups = [
      [{ key: "day_2026_03_02", label: null, path: null, rank: null }],
    ];
    second.groups = [
      [{ key: "day_2026_03_03", label: null, path: null, rank: null }],
    ];
    findEvents.mockResolvedValue([first, second]);

    const { groups } = await service.findMetrics(query({ grouping }));

    expect(
      groups.map(({ key, values }) => [key, values[0]?.value]),
    ).toStrictEqual([
      ["day_2026_03_02", 1],
      ["day_2026_03_03", 1],
    ]);
  });

  it("labels a group only the previous days had as the event tree labels it", async () => {
    expect.hasAssertions();

    const { findEvents, query, service } = await build([]);
    const previous = event("a", "02");

    previous.groups = [
      [{ key: "month_2026_02", label: null, path: null, rank: null }],
    ];
    findEvents.mockResolvedValueOnce([]).mockResolvedValueOnce([previous]);

    const { groups } = await service.findMetrics(
      query({
        compareToPrevious: true,
        grouping: [{ field: "month", tags: [] }],
      }),
    );

    expect(groups.map(({ key, label }) => [key, label])).toStrictEqual([
      ["month_2026_02", "February 2026"],
    ]);
  });

  it("labels an unmatched group from the previous days as Other when comparing", async () => {
    expect.hasAssertions();

    const { findEvents, query, service } = await build([]);
    const current = event("a", "02", MARS);
    const previous = event("b", "02");

    current.groups = [
      [
        {
          key: "planet_mars",
          label: "Mars",
          path: "Planet / Mars",
          rank: "Mars",
        },
      ],
    ];
    previous.groups = [[]];
    findEvents
      .mockResolvedValueOnce([current])
      .mockResolvedValueOnce([previous]);

    const { groups } = await service.findMetrics(
      query({
        compareToPrevious: true,
        grouping: [{ field: `tag:${PLANET}`, tags: [] }],
      }),
    );

    expect(
      groups.map(({ key, label, values }) => [
        key,
        label,
        values[0]?.value,
        values[0]?.previous,
      ]),
    ).toStrictEqual([
      ["planet_mars", "Mars", 1, 0],
      [null, "Other", 0, 1],
    ]);
  });

  it("measures the days of equal length before when comparing, moving the date rule", async () => {
    expect.hasAssertions();

    const { findEvents, query, service } = await build([event("a", "02")]);

    findEvents
      .mockResolvedValueOnce([event("a", "02"), event("b", "03")])
      .mockResolvedValueOnce([event("c", "02")]);

    const result = await service.findMetrics(
      query({ compareToPrevious: true }),
    );

    expect(result.total).toStrictEqual([
      { metric: "events", previous: 1, value: 2 },
    ]);
    expect(findEvents).toHaveBeenNthCalledWith(
      1,
      { dates: ["2026-03-01", "2026-03-31"] },
      MARCH,
      expect.anything(),
    );
    expect(findEvents.mock.calls[1]?.[0]).toStrictEqual({
      dates: ["2026-01-29", "2026-02-28"],
    });
    expect(findEvents.mock.calls[1]?.[1]).toMatchObject({
      rules: [{ values: ["2026-01-29", "2026-02-28"] }],
    });
  });

  describe("during groups", () => {
    /** An event of three days across the turn of the month, in the groups the levels key. */
    function turnEvent(...groups: EventRecord["groups"]): EventRecord {
      return createEventRecord({
        allTagIds: new Set([MARS]),
        directTagIds: [MARS],
        durationMinutes: 4320,
        end: new Date("2026-04-02T12:00:00Z"),
        groups,
        id: "turn",
        start: new Date("2026-03-30T12:00:00Z"),
        temporality: "Duration",
      });
    }

    const key = (value: string): EventRecord["groups"][number] => [
      { key: value, label: null, path: null, rank: null },
    ];
    const months = [
      { key: "during_month_2026_03", label: null, path: null, rank: null },
      { key: "during_month_2026_04", label: null, path: null, rank: null },
    ];
    const dates = between("2026-03-01", "2026-04-30");

    it("measures the duration inside each period, and the events whole", async () => {
      expect.hasAssertions();

      const { query, service } = await build([turnEvent(months)], "UTC");
      const { groups, total } = await service.findMetrics(
        query({
          filter: dates,
          grouping: [{ field: "during_month", tags: [] }],
          metrics: [
            "duration",
            "covered-duration",
            "events",
            "longest-duration",
            "median-duration",
          ],
        }),
      );

      expect(groups.map(({ key }) => key)).toStrictEqual([
        "during_month_2026_03",
        "during_month_2026_04",
      ]);

      for (const group of groups) {
        expect(group.values.map(({ value }) => value)).toStrictEqual([
          2160, 2160, 1, 4320, 4320,
        ]);
      }

      expect(total[0]?.value).toBe(4320);
    });

    it("keeps the clipped span for the groups beneath, and for a tag group's previews", async () => {
      expect.hasAssertions();

      const { query, service } = await build(
        [
          turnEvent(months, [
            { key: "planet", label: "Planet", path: "Planet", rank: "Planet" },
          ]),
        ],
        "UTC",
      );
      const { groups } = await service.findMetrics(
        query({
          filter: dates,
          grouping: [
            { field: "during_month", tags: [] },
            { field: `tag:${PLANET}`, tags: [] },
          ],
          metrics: ["duration"],
        }),
      );
      const [march] = groups;
      const [planet] = march?.children ?? [];
      const [mars] = planet?.children ?? [];

      expect(planet?.values[0]?.value).toBe(2160);
      expect(mars?.isPreview).toBe(true);
      expect(mars?.values[0]?.value).toBe(2160);
    });

    it("divides a percentage by the part of the period its parent and the dates leave", async () => {
      expect.hasAssertions();

      const { query, service } = await build(
        [turnEvent(months, key("during_week_2026_03_29"))],
        "UTC",
      );
      const { groups } = await service.findMetrics(
        query({
          filter: between("2026-04-01", "2026-04-30"),
          grouping: [
            { field: "during_month", tags: [] },
            { field: "during_week", tags: [] },
          ],
          metrics: ["covered-percent"],
        }),
      );
      const april = groups.find(({ key }) => key === "during_month_2026_04");

      expect(april?.children[0]?.values[0]?.value).toBe(37.5);
    });

    it("divides by the hours a clock-change day has", async () => {
      expect.hasAssertions();

      const day = createEventRecord({
        durationMinutes: 1380,
        end: new Date("2026-03-09T04:00:00Z"),
        groups: [key("during_day_2026_03_08")],
        id: "day",
        start: new Date("2026-03-08T05:00:00Z"),
      });
      const { query, service } = await build([day], "America/New_York");
      const { groups } = await service.findMetrics(
        query({
          grouping: [{ field: "during_day", tags: [] }],
          metrics: ["covered-percent", "total-time-percent"],
        }),
      );

      expect(groups[0]?.values.map(({ value }) => value)).toStrictEqual([
        100, 100,
      ]);
    });

    it("holds the previous period's values in the previous period's During groups", async () => {
      expect.hasAssertions();

      const { findEvents, query, service } = await build([], "UTC");
      const current = createEventRecord({
        durationMinutes: 60,
        end: new Date("2026-03-02T01:00:00Z"),
        groups: [key("during_month_2026_03")],
        id: "current",
        start: new Date("2026-03-02T00:00:00Z"),
        temporality: "Duration",
      });

      findEvents.mockResolvedValueOnce([current]).mockResolvedValueOnce([
        createEventRecord({
          durationMinutes: 2880,
          end: new Date("2026-03-01T12:00:00Z"),
          groups: [key("during_month_2026_02")],
          id: "earlier",
          start: new Date("2026-02-27T12:00:00Z"),
          temporality: "Duration",
        }),
      ]);

      const { groups } = await service.findMetrics(
        query({
          compareToPrevious: true,
          grouping: [{ field: "during_month", tags: [] }],
          metrics: ["duration"],
        }),
      );

      expect(
        groups.map(({ key: month, values }) => [month, values[0]]),
      ).toStrictEqual([
        [
          "during_month_2026_02",
          { metric: "duration", previous: 2160, value: 0 },
        ],
        [
          "during_month_2026_03",
          { metric: "duration", previous: 0, value: 60 },
        ],
      ]);
    });

    it("measures a Start group's whole duration", async () => {
      expect.hasAssertions();

      const { query, service } = await build(
        [turnEvent(key("month_2026_03"))],
        "UTC",
      );
      const { groups } = await service.findMetrics(
        query({
          filter: dates,
          grouping: [{ field: "month", tags: [] }],
          metrics: ["duration"],
        }),
      );

      expect(groups[0]?.values[0]?.value).toBe(4320);
    });
  });

  it("asks for a date rule", async () => {
    expect.hasAssertions();

    const { query, service } = await build([]);

    await expect(service.findMetrics(query({ filter: null }))).rejects.toThrow(
      /date filter/u,
    );
    await expect(
      service.findMetrics(
        query({
          compareToPrevious: true,
          filter: {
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
        }),
      ),
    ).rejects.toThrow(/date filter/u);
  });

  it("refuses a metric the catalog lacks", async () => {
    expect.hasAssertions();

    const { query, service } = await build([]);

    await expect(
      service.findMetrics(query({ metrics: ["nothing"] })),
    ).rejects.toThrow(/Unknown metric "nothing"/u);
  });

  it("makes the query of an input from the filter and levels the tag flags leave", async () => {
    expect.hasAssertions();

    const { query, service } = await build([]);
    const { index } = query();

    sanitizeFilter.mockReturnValue(null);
    sanitizeGrouping.mockReturnValue({
      colorBy: null,
      levels: [{ field: "year" }],
    });

    await expect(
      service.toQuery({
        compareToPrevious: true,
        grouping: [{ field: "year" }],
        metrics: ["events"],
        tagRoot: "planet",
      }),
    ).resolves.toStrictEqual({
      compareToPrevious: true,
      filter: null,
      grouping: [{ field: "year", tags: [] }],
      index,
      metrics: ["events"],
      tagRoot: PLANET,
    });
    await expect(
      service.toQuery({
        metrics: ["events"],
        tagRoot: "sign_zodiac_nowhere",
      }),
    ).resolves.toMatchObject({
      tagRoot: "",
    });
    expect(sanitizeFilter).toHaveBeenCalledWith(undefined, index);
    expect(sanitizeGrouping).toHaveBeenCalledWith(index, [{ field: "year" }]);
  });

  it("makes a query with no comparison, grouping or root unless the input names them", async () => {
    expect.hasAssertions();

    const { service } = await build([]);

    sanitizeFilter.mockReturnValue(null);
    sanitizeGrouping.mockReturnValue({ colorBy: null, levels: undefined });

    await expect(
      service.toQuery({ metrics: ["events"] }),
    ).resolves.toMatchObject({
      compareToPrevious: false,
      grouping: [],
      tagRoot: null,
    });
  });
});
