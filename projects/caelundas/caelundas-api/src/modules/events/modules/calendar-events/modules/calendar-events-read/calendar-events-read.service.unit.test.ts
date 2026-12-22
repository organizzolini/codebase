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
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { FilterableService } from "../../../../../filtering/modules/filterable/filterable.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { NaturalOrderService } from "../../../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../../../tags/tags.service";
import { EventsService } from "../../../../events.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingSqlService } from "../../../grouping/modules/grouping-sql/grouping-sql.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";
import { CalendarEventsFilterService } from "../calendar-events-input/modules/calendar-events-filter/calendar-events-filter.service";
import { CalendarEventsMeasureService } from "../calendar-events-measure/calendar-events-measure.service";

import { CalendarEventsReadService } from "./calendar-events-read.service";

import type { GroupNode } from "../../../grouping/grouping.types";
import type { Provider } from "@nestjs/common";

/** The service under test, its SQL services faked. */
async function create(
  options: Readonly<{
    count?: number;
    groups?: Map<string, Partial<GroupNode>>;
    primary?: string;
    timezone?: string;
  }> = {},
): Promise<{
  events: Record<string, ReturnType<typeof vi.fn>>;
  measure: ReturnType<typeof vi.fn>;
  providers: Provider[];
  service: CalendarEventsReadService;
}> {
  const index = await createTagIndex([]);
  const measures = createMeasuresService();

  vi.spyOn(measures, "getCatalog").mockResolvedValue(createSeedCatalog());

  const events = {
    describeMatched: vi.fn<() => unknown>().mockResolvedValue({
      count: options.count ?? 0,
      days: null,
      timezone: options.timezone,
    }),
    findPageIds: vi.fn<() => unknown>().mockResolvedValue(["a"]),
    findPrimaryTimezone: vi
      .fn<() => unknown>()
      .mockResolvedValue(options.primary),
    findRecords: vi.fn<() => unknown>().mockResolvedValue([]),
    match: vi.fn<() => unknown>().mockReturnValue({
      narrowed: false,
      parameters: [],
      sql: "select matched",
    }),
    rankFacets: vi.fn<() => unknown>().mockReturnValue([]),
  };
  const measure = vi
    .fn<() => Promise<unknown>>()
    .mockResolvedValueOnce(new Map())
    .mockResolvedValue(options.groups ?? new Map());
  const providers: Provider[] = [
    ...TAGS_PROVIDERS,
    CalendarEventsFilterService,
    CalendarEventsInputService,
    EventFilterCalendarFieldsService,
    EventFilterNumbersService,
    EventFilterTimeKeysService,
    EventFilterValuesService,
    FilterableService,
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
        measure,
        orderGroups: (nodes: readonly GroupNode[]) => [...nodes],
        resolveSpan: () => ({ clipped: false, span: { end: 0, start: 0 } }),
      },
    },
    { provide: EventsService, useValue: events },
    {
      provide: GroupingSqlService,
      useValue: { compile: () => ["select grouped"] },
    },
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

  return { events, measure, providers, service: instance };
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

  it("answers an empty page in UTC when no event matched", async () => {
    expect.hasAssertions();

    const { service } = await create();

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

  it("reads records for the ids of the asked page alone, in the matched zone", async () => {
    expect.hasAssertions();

    const { events, service } = await create({
      count: 12,
      timezone: "America/New_York",
    });
    const answer = await service.read({ pagination: { limit: 5, page: 2 } });

    expect(answer.timezone).toBe("America/New_York");
    expect(answer.eventPage?.pageInfo).toStrictEqual({
      count: 3,
      limit: 5,
      page: 2,
    });
    expect(events["findPageIds"]).toHaveBeenCalledExactlyOnceWith(
      expect.any(Object),
      expect.objectContaining({ limit: 5, offset: 5 }),
    );
    expect(events["findRecords"]).toHaveBeenCalledExactlyOnceWith(
      ["a"],
      expect.any(Object),
    );
    expect(events["findPrimaryTimezone"]).not.toHaveBeenCalled();
  });

  it("reads a dataset summary in the dataset's busiest zone", async () => {
    expect.hasAssertions();

    const { service } = await create({
      primary: "Asia/Tokyo",
      timezone: "America/New_York",
    });
    const answer = await service.read({
      pagination: { limit: 1, page: 1 },
      selection: [{ metric: "events" }, { metric: "first-start" }],
    });

    expect(answer.timezone).toBe("Asia/Tokyo");
  });

  it("describes and pages the measured groups in place of events", async () => {
    expect.hasAssertions();

    const { events, measure, service } = await create({
      groups: new Map([
        ["", { values: [] }],
        ["month_2026_03", { values: [] }],
      ]),
    });
    const answer = await service.read({ grouping: [["month"]] });

    expect(answer.eventPage).toBeNull();
    expect(answer.groupPage?.nodes).toStrictEqual([
      { key: "month_2026_03", label: "March 2026", values: [] },
      { key: null, label: "Other", values: [] },
    ]);
    expect(measure).toHaveBeenLastCalledWith(
      expect.objectContaining({ relation: "select grouped" }),
    );
    expect(events["findRecords"]).not.toHaveBeenCalled();
  });
});
