import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../../../testing/event-record";
import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  createTags,
  TAGS_PROVIDERS,
} from "../../../../../../../testing/tags/tag-index";
import { FilterOperator } from "../../../../../filtering/event-filter-rule.entities";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { TagsService } from "../../../../../tags/tags.service";
import { SortDirection, SortKey } from "../../../../events.entities";
import { EventsService } from "../../../../events.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "../../../grouping/modules/grouping-tree/grouping-tree.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";
import { CalendarEventsFilterService } from "../calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service";
import { CalendarEventsMeasureService } from "../calendar-events-measure/calendar-events-measure.service";
import { ZonedDaysService } from "../calendar-events-measure/modules/zoned-days/zoned-days.service";

import { CalendarEventsReadService } from "./calendar-events-read.service";

import type { TagSpec } from "../../../../../../../testing/tags/tag-index";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { EventRecord } from "../../../../events.types";
import type { EventGroupLevel } from "../../../grouping/grouping.types";
import type { SortLevel } from "../../../sorting/sorting.types";
import type { Provider } from "@nestjs/common";

/** Builds provider list for CalendarEventsReadService over an empty dataset. */
async function createProviders(): Promise<Provider[]> {
  const index = await createTagIndex([]);
  const catalog = createSeedCatalog();
  const measures = createMeasuresService();

  vi.spyOn(measures, "getCatalog").mockResolvedValue(catalog);

  return [
    ...TAGS_PROVIDERS,
    CalendarEventsFilterService,
    CalendarEventsInputService,
    CalendarEventsMeasureService,
    EventFilterValuesService,
    EventFilterNumbersService,
    EventFilterTimeKeysService,
    EventFilterCalendarFieldsService,
    FilteringService,
    GroupingPeriodsService,
    GroupingTreeService,
    GroupingService,
    PaginationService,
    SelectionService,
    SortingService,
    ZonedDaysService,
    {
      provide: EventsService,
      useValue: {
        describeDataset: vi.fn<() => Promise<null>>().mockResolvedValue(null),
        findEvents: vi.fn<() => Promise<never[]>>().mockResolvedValue([]),
        orderEvents: vi.fn<() => never[]>().mockReturnValue([]),
        rankFacets: vi.fn<() => never[]>().mockReturnValue([]),
      },
    },
    { provide: MeasuresService, useValue: measures },
    {
      provide: TagsService,
      useValue: {
        findBlocked: vi.fn<() => Set<string>>().mockReturnValue(new Set()),
        index: vi.fn<() => Promise<typeof index>>().mockResolvedValue(index),
      },
    },
  ];
}

describe(CalendarEventsReadService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsReadService, {
      providers: await createProviders(),
    });

    expect(instance).toBeInstanceOf(CalendarEventsReadService);
  });

  it("returns an ungrouped eventPage and UTC timezone on an empty dataset", async () => {
    expect.hasAssertions();

    const { instance: service } = await buildTestingModule(
      CalendarEventsReadService,
      {
        providers: await createProviders(),
      },
    );

    await expect(service.read({})).resolves.toStrictEqual({
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, limit: 100, page: 1 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "UTC",
      values: [],
    });
  });

  it("preserves earliest-start event order for grouped name DESC, start ASC tie-breaking", async () => {
    expect.hasAssertions();

    const tags: TagSpec[] = [
      {
        children: [{ id: "alpha-same", key: "alpha_same", name: "Same" }],
        id: "alpha",
        key: "alpha",
        name: "Group",
        rank: 1,
      },
      {
        children: [{ id: "beta-same", key: "beta_same", name: "Same" }],
        id: "beta",
        key: "beta",
        name: "Group",
        rank: 2,
      },
    ];
    const { index, service: tagsService } = await createTags(tags);
    const catalog = createSeedCatalog();
    const measures = createMeasuresService();

    vi.spyOn(measures, "getCatalog").mockResolvedValue(catalog);

    const events: EventRecord[] = [
      createEventRecord({
        allTagIds: new Set(["alpha", "alpha-same"]),
        directTagIds: ["alpha-same"],
        id: "e1",
        name: "A Early",
        start: Date.parse("2026-03-01T00:00:00.000Z"),
      }),
      createEventRecord({
        allTagIds: new Set(["beta", "beta-same"]),
        directTagIds: ["beta-same"],
        id: "e2",
        name: "B Middle",
        start: Date.parse("2026-03-05T00:00:00.000Z"),
      }),
      createEventRecord({
        allTagIds: new Set(["alpha", "alpha-same"]),
        directTagIds: ["alpha-same"],
        id: "e3",
        name: "Z Late",
        start: Date.parse("2026-03-10T00:00:00.000Z"),
      }),
    ];
    const refs: {
      grouping?: GroupingService;
      sorting?: SortingService;
    } = {};
    const orderEvents = vi.fn<
      (
        rows: readonly EventRecord[],
        sort: readonly SortLevel[],
        tagIndex: TagIndex,
      ) => EventRecord[]
    >((rows, sort, tagIndex) =>
      refs.sorting === undefined
        ? [...rows]
        : refs.sorting.orderEvents(
            rows,
            sort,
            refs.sorting.rank(
              tagsService.toFacets(tagsService.toFacetRows(tagIndex)),
            ),
          ),
    );
    const { instance: service, module } = await buildTestingModule(
      CalendarEventsReadService,
      {
        providers: [
          ...TAGS_PROVIDERS,
          CalendarEventsFilterService,
          CalendarEventsInputService,
          CalendarEventsMeasureService,
          EventFilterValuesService,
          EventFilterNumbersService,
          EventFilterTimeKeysService,
          EventFilterCalendarFieldsService,
          FilteringService,
          GroupingPeriodsService,
          GroupingTreeService,
          GroupingService,
          PaginationService,
          SelectionService,
          SortingService,
          ZonedDaysService,
          {
            provide: EventsService,
            useValue: {
              describeDataset: vi
                .fn<() => Promise<{ timezone: string }>>()
                .mockResolvedValue({ timezone: "UTC" }),
              findEvents: vi.fn<
                (
                  range: unknown,
                  filter: unknown,
                  options: {
                    grouping: readonly EventGroupLevel[];
                    index: TagIndex;
                  },
                ) => Promise<EventRecord[]>
              >(async (_range, _filter, options) => {
                await Promise.resolve();
                const cloned = events.map((row) => ({ ...row }));

                refs.grouping?.annotate(cloned, options.grouping, {
                  dates: null,
                  index: options.index,
                });

                return cloned;
              }),
              orderEvents,
              rankFacets: (tagIndex: TagIndex) =>
                tagsService.toFacets(tagsService.toFacetRows(tagIndex)),
            },
          },
          { provide: MeasuresService, useValue: measures },
          {
            provide: TagsService,
            useValue: {
              findBlocked: tagsService.findBlocked.bind(tagsService),
              index: vi.fn<() => Promise<TagIndex>>().mockResolvedValue(index),
            },
          },
        ],
      },
    );

    refs.grouping = module.get(GroupingService);
    refs.sorting = module.get(SortingService);

    const answer = await service.read({
      grouping: [["alpha_same", "beta_same"]],
      sorting: [
        {
          metric: "name",
          sortDirection: SortDirection.DESC,
          sortKey: SortKey.METRIC,
        },
        {
          metric: "start",
          sortDirection: SortDirection.ASC,
          sortKey: SortKey.METRIC,
        },
      ],
    });

    expect(orderEvents).not.toHaveBeenCalled();
    expect(answer.groupPage?.nodes.map((node) => node.key)).toStrictEqual([
      "alpha_same",
      "beta_same",
    ]);
  });

  it("uses overlapDates (not SQL bounding dates) for during_day metrics on an end-day filter and orders by non-root parent tag", async () => {
    expect.hasAssertions();

    const tags: TagSpec[] = [
      {
        children: [
          {
            children: [
              { id: "mars", key: "body_planet_mars", name: "Mars", rank: 1 },
              { id: "venus", key: "body_planet_venus", name: "Venus", rank: 2 },
            ],
            id: "planet",
            key: "body_planet",
            name: "Planet",
            rank: 1,
          },
        ],
        id: "body",
        key: "body",
        name: "Body",
        rank: 1,
      },
    ];
    const { index, service: tagsService } = await createTags(tags);
    const catalog = createSeedCatalog();
    const measures = createMeasuresService();

    vi.spyOn(measures, "getCatalog").mockResolvedValue(catalog);

    const crossing = createEventRecord({
      allTagIds: new Set(["body", "planet", "venus"]),
      directTagIds: ["venus"],
      durationMinutes: 2280,
      end: Date.parse("2026-04-02T10:00:00.000Z"),
      endLocalDay: "2026-04-02",
      id: "cross",
      name: "Crossing",
      start: Date.parse("2026-03-31T20:00:00.000Z"),
      startLocalDay: "2026-03-31",
      tags: [
        {
          depth: 2,
          id: "body_planet_venus",
          name: "Venus",
          names: ["Body", "Planet", "Venus"],
          path: "body_planet_venus",
          slug: "venus",
        },
      ],
    });
    const marsEvent = createEventRecord({
      allTagIds: new Set(["body", "mars", "planet"]),
      directTagIds: ["mars"],
      durationMinutes: 60,
      end: Date.parse("2026-04-02T01:00:00.000Z"),
      endLocalDay: "2026-04-02",
      id: "mars-e",
      name: "Mars Event",
      start: Date.parse("2026-04-02T00:00:00.000Z"),
      startLocalDay: "2026-04-02",
      tags: [
        {
          depth: 2,
          id: "body_planet_mars",
          name: "Mars",
          names: ["Body", "Planet", "Mars"],
          path: "body_planet_mars",
          slug: "mars",
        },
      ],
    });
    const refs: {
      grouping?: GroupingService;
      sorting?: SortingService;
    } = {};
    const { instance: service, module } = await buildTestingModule(
      CalendarEventsReadService,
      {
        providers: [
          ...TAGS_PROVIDERS,
          CalendarEventsFilterService,
          CalendarEventsInputService,
          CalendarEventsMeasureService,
          EventFilterValuesService,
          EventFilterNumbersService,
          EventFilterTimeKeysService,
          EventFilterCalendarFieldsService,
          FilteringService,
          GroupingPeriodsService,
          GroupingTreeService,
          GroupingService,
          PaginationService,
          SelectionService,
          SortingService,
          ZonedDaysService,
          {
            provide: EventsService,
            useValue: {
              describeDataset: vi
                .fn<() => Promise<{ timezone: string }>>()
                .mockResolvedValue({ timezone: "UTC" }),
              findEvents: vi.fn<
                (
                  range: unknown,
                  filter: unknown,
                  options: {
                    grouping: readonly EventGroupLevel[];
                    index: TagIndex;
                  },
                ) => Promise<EventRecord[]>
              >(async (_range, _filter, options) => {
                await Promise.resolve();
                const cloned = [crossing, marsEvent].map((row) => ({ ...row }));

                refs.grouping?.annotate(cloned, options.grouping, {
                  dates: null,
                  index: options.index,
                });

                return cloned;
              }),
              orderEvents: (
                rows: readonly EventRecord[],
                sort: readonly SortLevel[],
                tagIndex: TagIndex,
              ) =>
                refs.sorting === undefined
                  ? [...rows]
                  : refs.sorting.orderEvents(
                      rows,
                      sort,
                      refs.sorting.rank(
                        tagsService.toFacets(tagsService.toFacetRows(tagIndex)),
                      ),
                    ),
              rankFacets: (tagIndex: TagIndex) =>
                tagsService.toFacets(tagsService.toFacetRows(tagIndex)),
            },
          },
          { provide: MeasuresService, useValue: measures },
          {
            provide: TagsService,
            useValue: {
              findBlocked: tagsService.findBlocked.bind(tagsService),
              index: vi.fn<() => Promise<TagIndex>>().mockResolvedValue(index),
            },
          },
        ],
      },
    );

    refs.grouping = module.get(GroupingService);
    refs.sorting = module.get(SortingService);

    const duringAnswer = await service.read({
      filtering: [
        {
          operator: FilterOperator.IS_ANY_OF,
          values: ["end_day_2026_04_02"],
        },
      ],
      grouping: [["during_day"]],
      selection: [{ metric: "duration" }],
      sorting: [
        {
          metric: "duration",
          sortDirection: SortDirection.DESC,
          sortKey: SortKey.METRIC,
        },
      ],
    });

    expect(
      duringAnswer.groupPage?.nodes.map((node) => ({
        duration: node.values[0]?.value,
        key: node.key,
      })),
    ).toStrictEqual([
      { duration: 1440, key: "during_day_2026_04_01" },
      { duration: 660, key: "during_day_2026_04_02" },
      { duration: 240, key: "during_day_2026_03_31" },
    ]);

    const sortedEvents = await service.read({
      sorting: [
        {
          sortDirection: SortDirection.ASC,
          sortKey: SortKey.TAG,
          tag: "body_planet",
        },
      ],
    });

    expect(sortedEvents.eventPage?.nodes.map((node) => node.id)).toStrictEqual([
      "mars-e",
      "cross",
    ]);

    const sortedGroupsDesc = await service.read({
      grouping: [["body_planet"]],
      sorting: [
        {
          sortDirection: SortDirection.DESC,
          sortKey: SortKey.TAG,
          tag: "body_planet",
        },
      ],
    });

    expect(
      sortedGroupsDesc.groupPage?.nodes.map((node) => node.key),
    ).toStrictEqual(["body_planet_venus", "body_planet_mars"]);

    const sortedByRoot = await service.read({
      sorting: [
        {
          sortDirection: SortDirection.DESC,
          sortKey: SortKey.TAG,
          tag: "body",
        },
      ],
    });

    expect(sortedByRoot.eventPage?.nodes.map((node) => node.id)).toStrictEqual([
      "cross",
      "mars-e",
    ]);
  });

  it("reads timezone from loaded events without calling describeDataset when events are present", async () => {
    expect.hasAssertions();

    const describeDataset = vi
      .fn<() => Promise<{ timezone: string }>>()
      .mockResolvedValue({ timezone: "America/New_York" });
    const loaded = createEventRecord({
      id: "e1",
      name: "Equinox",
      timezone: "America/New_York",
    });
    const baseProviders = await createProviders();
    const providers = baseProviders.map((provider) =>
      typeof provider === "object" &&
      "provide" in provider &&
      provider.provide === EventsService
        ? {
            provide: EventsService,
            useValue: {
              describeDataset,
              findEvents: vi
                .fn<() => Promise<EventRecord[]>>()
                .mockResolvedValue([loaded]),
              findFirstEvents: vi
                .fn<() => Promise<EventRecord[]>>()
                .mockResolvedValue([]),
              orderEvents: vi.fn<() => EventRecord[]>().mockReturnValue([]),
              rankFacets: vi.fn<() => never[]>().mockReturnValue([]),
              summarizeDataset: vi
                .fn<() => Promise<null>>()
                .mockResolvedValue(null),
            },
          }
        : provider,
    );
    const { instance: service } = await buildTestingModule(
      CalendarEventsReadService,
      {
        providers,
      },
    );

    const answer = await service.read({});

    expect(answer.timezone).toBe("America/New_York");
    expect(describeDataset).not.toHaveBeenCalled();
  });

  it("answers unfiltered dataset-span queries via SQL without calling findEvents", async () => {
    expect.hasAssertions();

    const firstStart = new Date("2026-01-01T00:00:00.000Z");
    const lastStart = new Date("2026-12-31T23:00:00.000Z");
    const firstEvent = createEventRecord({
      id: "first",
      name: "New Year",
      start: firstStart.getTime(),
      timezone: "America/New_York",
    });
    const findEvents = vi
      .fn<() => Promise<EventRecord[]>>()
      .mockResolvedValue([]);
    const findFirstEvents = vi
      .fn<() => Promise<EventRecord[]>>()
      .mockResolvedValue([firstEvent]);
    const summarizeDataset = vi
      .fn<
        () => Promise<null | {
          count: number;
          firstStart: Date;
          lastStart: Date;
          timezone: string;
        }>
      >()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        count: 125_000,
        firstStart,
        lastStart,
        timezone: "America/New_York",
      });
    const baseProviders = await createProviders();
    const providers = baseProviders.map((provider) =>
      typeof provider === "object" &&
      "provide" in provider &&
      provider.provide === EventsService
        ? {
            provide: EventsService,
            useValue: {
              describeDataset: vi
                .fn<() => Promise<null>>()
                .mockResolvedValue(null),
              findEvents,
              findFirstEvents,
              orderEvents: vi.fn<() => EventRecord[]>().mockReturnValue([]),
              rankFacets: vi.fn<() => never[]>().mockReturnValue([]),
              summarizeDataset,
            },
          }
        : provider,
    );
    const { instance: service } = await buildTestingModule(
      CalendarEventsReadService,
      {
        providers,
      },
    );
    const input = {
      pagination: { limit: 1, page: 1 },
      selection: [
        { metric: "events" },
        { metric: "first-start" },
        { metric: "last-start" },
      ],
    };

    const emptyAnswer = await service.read(input);

    expect(emptyAnswer).toStrictEqual({
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, limit: 1, page: 1 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "UTC",
      values: [
        { metric: "events", previous: null, value: 0 },
        { metric: "first-start", previous: null, value: null },
        { metric: "last-start", previous: null, value: null },
      ],
    });
    expect(findFirstEvents).not.toHaveBeenCalled();

    const populatedAnswer = await service.read(input);

    expect(populatedAnswer).toStrictEqual({
      eventPage: {
        nodes: [
          expect.objectContaining({
            end: new Date(firstEvent.end),
            id: "first",
            start: firstStart,
          }),
        ],
        pageInfo: { count: 125_000, limit: 1, page: 1 },
        totalCount: 125_000,
      },
      groupPage: null,
      timezone: "America/New_York",
      values: [
        { metric: "events", previous: null, value: 125_000 },
        { metric: "first-start", previous: null, value: firstStart.getTime() },
        { metric: "last-start", previous: null, value: lastStart.getTime() },
      ],
    });
    expect(findFirstEvents).toHaveBeenCalledExactlyOnceWith(
      1,
      expect.any(Object),
    );
    expect(findEvents).not.toHaveBeenCalled();
  });

  it("does not answer a query that asks for spans from the dataset summary", async () => {
    expect.hasAssertions();

    const summarizeDataset = vi
      .fn<() => Promise<null>>()
      .mockResolvedValue(null);
    const findEvents = vi
      .fn<() => Promise<EventRecord[]>>()
      .mockResolvedValue([]);
    const baseProviders = await createProviders();
    const providers = baseProviders.map((provider) =>
      typeof provider === "object" &&
      "provide" in provider &&
      provider.provide === EventsService
        ? {
            provide: EventsService,
            useValue: {
              describeDataset: vi
                .fn<() => Promise<null>>()
                .mockResolvedValue(null),
              findEvents,
              orderEvents: vi.fn<() => EventRecord[]>().mockReturnValue([]),
              rankFacets: vi.fn<() => never[]>().mockReturnValue([]),
              summarizeDataset,
            },
          }
        : provider,
    );
    const { instance: service } = await buildTestingModule(
      CalendarEventsReadService,
      { providers },
    );

    const answer = await service.read({
      pagination: { limit: 1, page: 1 },
      selection: [
        { metric: "events" },
        { span: { first: "2026-12-06", last: "2026-12-12" } },
      ],
    });

    expect(summarizeDataset).not.toHaveBeenCalled();
    expect(findEvents).toHaveBeenCalledTimes(1);
    expect(answer.values).toStrictEqual([
      { metric: "events", previous: null, value: 0 },
    ]);
  });
});
