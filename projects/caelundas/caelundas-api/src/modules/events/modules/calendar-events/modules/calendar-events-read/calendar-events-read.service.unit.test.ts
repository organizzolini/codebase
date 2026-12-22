import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../../../testing/tags/tag-index";
import { FilterOperator } from "../../../../../filtering/event-filter-rule.entities";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { NaturalOrderService } from "../../../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../../../tags/tags.service";
import { SortKey } from "../../../../events.entities";
import { EventsService } from "../../../../events.service";
import { EventsQueryService } from "../../../events-query/events-query.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";
import { CalendarEventsFilterService } from "../calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service";
import { CalendarEventsSpansService } from "../calendar-events-input/modules/calendar-events-spans/calendar-events-spans.service";
import { CalendarEventsMeasureService } from "../calendar-events-measure/calendar-events-measure.service";

import { CalendarEventsReadService } from "./calendar-events-read.service";

import type {
  EventsQuery,
  EventsRow,
} from "../../../events-query/events-query.types";
import type { GroupNode } from "../../../grouping/grouping.types";
import type { Provider } from "@nestjs/common";

/** The service under test, its one statement faked. */
async function create(
  options: Readonly<{
    groups?: Map<string, Partial<GroupNode>>;
    rows?: EventsRow[];
  }> = {},
): Promise<{
  compile: ReturnType<typeof vi.fn<(query: EventsQuery) => unknown>>;
  events: Record<string, ReturnType<typeof vi.fn>>;
  providers: Provider[];
  service: CalendarEventsReadService;
}> {
  const index = await createTagIndex([]);
  const measures = createMeasuresService();

  vi.spyOn(measures, "getCatalog").mockResolvedValue(createSeedCatalog());

  const events = {
    findRecords: vi.fn<() => unknown>().mockResolvedValue([]),
    listNames: vi.fn<() => unknown>().mockResolvedValue(["Watch"]),
    query: vi.fn<() => unknown>().mockResolvedValue(options.rows ?? []),
    rankFacets: vi.fn<() => unknown>().mockReturnValue([]),
  };
  const compile = vi.fn<(query: EventsQuery) => unknown>(() => ({
    columns: new Map(),
    parameters: [],
    sql: "select one",
  }));
  const providers: Provider[] = [
    ...TAGS_PROVIDERS,
    CalendarEventsFilterService,
    CalendarEventsSpansService,
    CalendarEventsInputService,
    EventFilterCalendarFieldsService,
    EventFilterNumbersService,
    EventFilterTimeKeysService,
    EventFilterValuesService,
    FilteringService,
    GroupingPeriodsService,
    GroupingService,
    NaturalOrderService,
    PaginationService,
    SelectionService,
    SortingService,
    {
      provide: CalendarEventsMeasureService,
      useValue: {
        isSpanned: () => false,
        measure: () => ({
          groups: options.groups ?? new Map(),
          whole: { values: [] },
        }),
        orderGroups: (nodes: readonly GroupNode[]) => [...nodes],
      },
    },
    { provide: EventsQueryService, useValue: { compile } },
    { provide: EventsService, useValue: events },
    { provide: MeasuresService, useValue: measures },
    {
      provide: TagsService,
      useValue: {
        findBlocked: () => new Set(),
        index: vi.fn<() => unknown>().mockResolvedValue(index),
      },
    },
  ];
  const { instance } = await buildTestingModule(CalendarEventsReadService, {
    providers,
  });

  return { compile, events, providers, service: instance };
}

describe(CalendarEventsReadService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { providers } = await create();
    const { instance } = await buildTestingModule(CalendarEventsReadService, {
      providers,
    });

    expect(instance).toBeInstanceOf(CalendarEventsReadService);
  });

  it("answers an empty page in the header's zone with one statement", async () => {
    expect.hasAssertions();

    const { events, service } = await create({
      rows: [{ part: "header", total: 0, zone: "UTC" }],
    });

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
    expect(events["query"]).toHaveBeenCalledExactlyOnceWith("select one", []);
  });

  it("reads records for the ids of the event rows, in their order", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create({
      rows: [
        { id: "b", n: 2, part: "event" },
        { id: "a", n: 1, part: "event" },
        { part: "header", total: 12, zone: "America/New_York" },
      ],
    });
    const answer = await service.read({
      pagination: { limit: 5, page: 2 },
      sorting: [{ metric: "name", sortKey: SortKey.METRIC }],
    });

    expect(answer.timezone).toBe("America/New_York");
    expect(answer.eventPage?.pageInfo).toStrictEqual({
      count: 3,
      limit: 5,
      page: 2,
    });
    expect(events["findRecords"]).toHaveBeenCalledExactlyOnceWith(
      ["a", "b"],
      expect.any(Object),
    );
    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ names: ["Watch"], zone: "first" }),
    );
  });

  it("reads a dataset summary in the dataset's busiest zone", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create();

    await service.read({
      pagination: { limit: 1, page: 1 },
      selection: [{ metric: "events" }, { metric: "first-start" }],
    });

    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ zone: "primary" }),
    );
    expect(events["listNames"]).not.toHaveBeenCalled();
  });

  it("describes and pages the measured groups in place of events", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create({
      groups: new Map([["month_2026_03", { values: [] }]]),
      rows: [{ part: "header", total: 1, zone: "UTC" }],
    });
    const answer = await service.read({
      filtering: [
        {
          field: "date",
          operator: FilterOperator.BETWEEN,
          values: ["2026-03-01", "2026-03-31"],
        },
      ],
      grouping: [["month"]],
      selection: [{ column: "start" }, { days: true }],
      sorting: [{ metric: "name", sortKey: SortKey.METRIC }],
    });

    expect(answer.eventPage).toBeNull();
    expect(answer.groupPage?.nodes).toStrictEqual([
      { key: "month_2026_03", label: "March 2026", values: [] },
    ]);
    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        columns: ["start"],
        group: expect.objectContaining({ days: true }) as unknown,
        names: [],
      }),
    );
    expect(events["findRecords"]).not.toHaveBeenCalled();
    expect(events["listNames"]).not.toHaveBeenCalled();
  });
});
