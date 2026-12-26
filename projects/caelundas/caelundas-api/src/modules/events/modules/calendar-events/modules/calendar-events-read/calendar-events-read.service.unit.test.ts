import { describe, expect, it, vi } from "vitest";

import { SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTES_PROVIDERS,
  createAttributeIndex,
} from "../../../../../../../testing/attributes/attribute-index";
import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../../../testing/metrics/metric-catalog";
import { AttributesService } from "../../../../../attributes/attributes.service";
import { NaturalOrderService } from "../../../../../attributes/modules/natural-order/natural-order.service";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { EventsService } from "../../../../events.service";
import { EventsQueryService } from "../../../events-query/events-query.service";
import { GroupingService } from "../../../grouping/grouping.service";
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

/** The page the reads ask for. */
const PAGE = { page: 1, size: 100 };

/** The service under test, its statements faked: each compiled query names its rows. */
async function create(
  answer: (query: EventsQuery) => EventsRow[] = () => [],
): Promise<{
  compile: ReturnType<typeof vi.fn<(query: EventsQuery) => unknown>>;
  events: Record<string, ReturnType<typeof vi.fn>>;
  providers: Provider[];
  service: CalendarEventsReadService;
}> {
  const index = await createAttributeIndex([]);
  const measures = createMeasuresService();

  vi.spyOn(measures, "getCatalog").mockResolvedValue(createSeedCatalog());

  const compiled: EventsQuery[] = [];
  const events = {
    findRecords: vi.fn<() => unknown>().mockResolvedValue([]),
    query: vi.fn<(statement: { sql: string }) => Promise<unknown>>(
      async ({ sql }) => {
        const query = compiled[Number(sql)];
        const rows = query === undefined ? [] : answer(query);

        return await Promise.resolve(rows);
      },
    ),
  };
  const compile = vi.fn<(query: EventsQuery) => unknown>((query) => ({
    parameters: [],
    sql: String(compiled.push(query) - 1),
  }));
  const providers: Provider[] = [
    ...ATTRIBUTES_PROVIDERS,
    CalendarEventsFilterService,
    CalendarEventsInputService,
    EventFilterCalendarFieldsService,
    EventFilterNumbersService,
    EventFilterTimeKeysService,
    EventFilterValuesService,
    FilteringService,
    GroupingService,
    NaturalOrderService,
    PaginationService,
    SelectionService,
    SortingService,
    { provide: EventsQueryService, useValue: { compile } },
    { provide: EventsService, useValue: events },
    { provide: MeasuresService, useValue: measures },
    {
      provide: AttributesService,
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

  it("answers an empty page in New York's zone, in one statement", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create();

    await expect(
      service.read({ query: { pagination: PAGE } }),
    ).resolves.toStrictEqual({
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, page: 1, size: 100 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "America/New_York",
    });
    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ zone: "America/New_York" }),
    );
    expect(events["query"]).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ sql: "0" }),
    );
  });

  it("reads records for the ids of the event rows, in their order", async () => {
    expect.hasAssertions();

    const { events, service } = await create(() => [
      { id: "a", total: 12 },
      { id: "b", total: 12 },
    ]);
    const answer = await service.read({
      query: {
        pagination: { page: 2, size: 5 },
        sorting: { levels: [{ field: "name", order: SortOrder.ASCENDING }] },
      },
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
      metrics: ["events", "first-start", "total-duration"],
      query: { pagination: PAGE },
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
      { distinct_start: 4, k0: "month-2026-03", total: 7 },
    ]);
    const answer = await service.read({
      query: {
        grouping: { levels: ["month"] },
        pagination: PAGE,
        selecting: { attributes: ["start"] },
        sorting: { levels: [{ field: "name", order: SortOrder.ASCENDING }] },
      },
    });

    expect(answer.eventPage).toBeNull();
    expect(answer.groupPage).toStrictEqual({
      nodes: [
        {
          levels: [{ key: "month-2026-03", label: "March 2026" }],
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
      { k0: "month-2026-03", k1: "", total: 1 },
    ]);
    const answer = await service.read({
      query: { grouping: { levels: ["month", "year"] }, pagination: PAGE },
    });

    expect(answer.groupPage?.nodes[0]?.levels).toStrictEqual([
      { key: "month-2026-03", label: "March 2026" },
      { key: null, label: "Other" },
    ]);
  });
});
