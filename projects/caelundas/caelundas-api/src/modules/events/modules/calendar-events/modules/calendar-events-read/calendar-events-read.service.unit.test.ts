import { afterEach, describe, expect, it, vi } from "vitest";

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
  afterEach(() => {
    vi.useRealTimers();
  });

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
    });
    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ zone: "Asia/Kolkata" }),
    );
    expect(events["query"]).toHaveBeenCalledTimes(2);
  });

  it("remembers the zone for a minute, for reads made together too", async () => {
    expect.hasAssertions();

    vi.useFakeTimers({ toFake: ["Date"] });

    const { events, service } = await create();
    const countZoneReads = (): number =>
      events["query"]?.mock.calls.filter(([sql]) => sql === "zone").length ?? 0;

    await Promise.all([service.read({}), service.read({})]);
    vi.advanceTimersByTime(59_999);
    await service.read({});

    expect(countZoneReads()).toBe(1);

    vi.advanceTimersByTime(1);
    await service.read({});

    expect(countZoneReads()).toBe(2);
  });

  it("reads the zone again after a failed read", async () => {
    expect.hasAssertions();

    const { events, service } = await create(() => [], "Asia/Kolkata");
    events["query"]?.mockRejectedValueOnce(new Error("no connection"));

    await expect(service.read({})).rejects.toThrow("no connection");
    await expect(service.read({})).resolves.toMatchObject({
      timezone: "Asia/Kolkata",
    });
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

  it("measures the whole set as one group, its values under the names asked", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create(() => [
      { duration: 90, events: 3, "first-start": null },
    ]);
    const answer = await service.read({
      selection: ["events", "first-start", "total-duration"],
    });

    expect(answer.eventPage).toBeNull();
    expect(answer.groupPage).toStrictEqual({
      nodes: [
        {
          levels: [],
          values: [
            { field: "events", value: 3 },
            { field: "first-start", value: null },
            { field: "total-duration", value: 90 },
          ],
        },
      ],
      pageInfo: { count: 1, page: 1, size: 100 },
      totalCount: 1,
    });
    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ grouping: [] }),
    );
    expect(events["findRecords"]).not.toHaveBeenCalled();
  });

  it("describes and pages the measured groups in place of events", async () => {
    expect.hasAssertions();

    const { events, service } = await create(() => [
      { distinct_start: 4, k0: "month_2026_03", total: 7 },
    ]);
    const answer = await service.read({
      grouping: [["month"]],
      selection: ["start"],
      sorting: [{ field: "name", order: SortOrder.ASCENDING }],
    });

    expect(answer.eventPage).toBeNull();
    expect(answer.groupPage).toStrictEqual({
      nodes: [
        {
          levels: [{ key: "month_2026_03", label: "March 2026" }],
          values: [{ field: "start", value: 4 }],
        },
      ],
      pageInfo: { count: 1, page: 1, size: 100 },
      totalCount: 7,
    });
    expect(events["findRecords"]).not.toHaveBeenCalled();
  });

  it("keys every grouping level, an unmatched one as Other", async () => {
    expect.hasAssertions();

    const { service } = await create(() => [
      { k0: "month_2026_03", k1: "", total: 1 },
    ]);
    const answer = await service.read({ grouping: [["month"], ["year"]] });

    expect(answer.groupPage?.nodes[0]?.levels).toStrictEqual([
      { key: "month_2026_03", label: "March 2026" },
      { key: null, label: "Other" },
    ]);
  });
});
