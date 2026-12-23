import { describe, expect, it, vi } from "vitest";

import { SortOrder } from "@codebase/interface";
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

import { CalendarEventsReadService } from "./calendar-events-read.service";

import type {
  EventsQuery,
  EventsRow,
} from "../../../events-query/events-query.types";
import type { Provider } from "@nestjs/common";

/** The service under test, its statements faked: each compiled query names its rows. */
async function create(
  answer: (query: EventsQuery) => EventsRow[] = () => [],
  zone = "UTC",
): Promise<{
  compile: ReturnType<typeof vi.fn<(query: EventsQuery) => unknown>>;
  events: Record<string, ReturnType<typeof vi.fn>>;
  providers: Provider[];
  service: CalendarEventsReadService;
}> {
  const index = await createTagIndex([]);
  const measures = createMeasuresService();

  vi.spyOn(measures, "getCatalog").mockResolvedValue(createSeedCatalog());

  const compiled: EventsQuery[] = [];
  const events = {
    findRecords: vi.fn<() => unknown>().mockResolvedValue([]),
    query: vi.fn<(sql: string) => Promise<unknown>>(async (sql) => {
      const query = compiled[Number(sql)];
      const rows = query === undefined ? [{ timezone: zone }] : answer(query);

      return await Promise.resolve(rows);
    }),
    rankFacets: vi.fn<() => unknown>().mockReturnValue([]),
  };
  const compile = vi.fn<(query: EventsQuery) => unknown>((query) => ({
    parameters: [],
    sql: String(compiled.push(query) - 1),
  }));
  const compileZone = (): unknown => ({ parameters: [], sql: "zone" });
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
    { provide: EventsQueryService, useValue: { compile, compileZone } },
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

  it("answers an empty page in the dataset's busiest zone", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create(() => [], "Asia/Kolkata");

    await expect(service.read({})).resolves.toStrictEqual({
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, page: 1, size: 100 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "Asia/Kolkata",
      values: [],
    });
    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ zone: "Asia/Kolkata" }),
    );
    expect(events["query"]).toHaveBeenCalledTimes(2);
  });

  it("reads records for the ids of the event rows, in their order", async () => {
    expect.hasAssertions();

    const { events, service } = await create(() => [
      { id: "a", total: 12 },
      { id: "b", total: 12 },
    ]);
    const answer = await service.read({
      pagination: { page: 2, size: 5 },
      sorting: [{ field: "name", order: SortOrder.ASCENDING }],
    });

    expect(answer.eventPage?.pageInfo).toStrictEqual({
      count: 3,
      page: 2,
      size: 5,
    });
    expect(events["findRecords"]).toHaveBeenCalledExactlyOnceWith(
      ["a", "b"],
      expect.any(Object),
    );
  });

  it("measures the whole set as one group beside the page", async () => {
    expect.hasAssertions();

    const { compile, service } = await create((query) =>
      query.page === null ? [{ events: 3, "first-start": null }] : [],
    );
    const answer = await service.read({
      selection: [{ metric: "events" }, { metric: "first-start" }],
    });

    expect(answer.values).toStrictEqual([
      { metric: "events", previous: null, value: 3 },
      { metric: "first-start", previous: null, value: null },
    ]);
    expect(compile).toHaveBeenCalledWith(
      expect.objectContaining({ grouping: [], page: null }),
    );
  });

  it("describes and pages the measured groups in place of events", async () => {
    expect.hasAssertions();

    const { events, service } = await create((query) =>
      query.page === null
        ? []
        : [{ distinct_start: 4, k0: "month_2026_03", total: 7 }],
    );
    const answer = await service.read({
      grouping: [["month"]],
      selection: [{ column: "start" }],
      sorting: [{ field: "name", order: SortOrder.ASCENDING }],
    });

    expect(answer.eventPage).toBeNull();
    expect(answer.groupPage).toStrictEqual({
      nodes: [
        {
          key: "month_2026_03",
          label: "March 2026",
          values: [{ metric: "column:start", previous: null, value: 4 }],
        },
      ],
      pageInfo: { count: 1, page: 1, size: 100 },
      totalCount: 7,
    });
    expect(events["findRecords"]).not.toHaveBeenCalled();
  });

  it("ends each group's values with its spans, as asked, then its days in order", async () => {
    expect.hasAssertions();

    const { service } = await create((query) => {
      if (query.grouping.length === 2) {
        return [
          { k0: "month_2026_03", k1: "during_day_2026_03_10", size: 1 },
          { k0: "month_2026_03", k1: "during_day_2026_03_02", size: 2 },
          { k0: "month_2026_03", k1: "", size: 9 },
        ];
      }

      if (query.through !== null) {
        return query.through.first === "2026-03-08"
          ? [{ k0: "month_2026_03", size: 2 }]
          : [];
      }

      return [{ k0: "month_2026_03", total: 1 }];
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
      selection: [
        { days: true },
        { span: { first: "2026-03-08", last: "2026-03-14" } },
        { span: { first: "2026-03-01", last: "2026-03-01" } },
      ],
    });

    expect(
      answer.groupPage?.nodes[0]?.values.map(
        ({ metric, value }) => `${metric}=${String(value)}`,
      ),
    ).toStrictEqual([
      "span:2026-03-08:2026-03-14=2",
      "span:2026-03-01:2026-03-01=0",
      "day:2026-03-02=2",
      "day:2026-03-10=1",
    ]);
  });
});
