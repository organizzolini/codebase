import { describe, expect, it, vi } from "vitest";

import {
  QueryPathsService,
  QueryRootsService,
  SortOrder,
} from "@codebase/interface";
import {
  QuerySqlEntityService,
  QuerySqlFilteringService,
} from "@codebase/persistence";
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
import { EventFilterMapService } from "../../../../../filtering/modules/event-filter-map/event-filter-map.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { EventsService } from "../../../../events.service";
import { EventsQueryService } from "../../../events-query/events-query.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";
import { CalendarEventsRootsService } from "../calendar-events-input/modules/calendar-events-roots/calendar-events-roots.service";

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
    CalendarEventsInputService,
    CalendarEventsRootsService,
    QueryPathsService,
    QueryRootsService,
    EventFilterMapService,
    EventFilterTimeKeysService,
    EventFilterValuesService,
    FilteringService,
    QuerySqlEntityService,
    QuerySqlFilteringService,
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
        toRows: () => [],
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
      service.read({ queries: [{ pagination: PAGE }] }),
    ).resolves.toStrictEqual([
      {
        eventPage: {
          nodes: [],
          pageInfo: { count: 1, page: 1, size: 100 },
          totalCount: 0,
        },
        groupPage: null,
        timezone: "America/New_York",
      },
    ]);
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
      { id: "a", path: 0, total: 12 },
      { id: "b", path: 0, total: 12 },
    ]);
    const [answer] = await service.read({
      queries: [
        {
          pagination: { page: 2, size: 5 },
          sorting: { facets: [{ field: "name", order: SortOrder.ASCENDING }] },
        },
      ],
    });

    expect(answer?.eventPage?.pageInfo).toStrictEqual({
      count: 3,
      page: 2,
      size: 5,
    });
    expect(events["findRecords"]).toHaveBeenCalledExactlyOnceWith(
      ["a", "b"],
      expect.any(Object),
    );
  });

  it("reads the records of several paths once, each path's in its own order", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create(() => [
      { id: "a", path: 0, total: 2 },
      { id: "b", path: 0, total: 2 },
      { id: null, path: 1, total: 0 },
      { id: "c", path: 2, total: 2 },
      { id: "a", path: 2, total: 2 },
    ]);
    events["findRecords"]?.mockResolvedValue(
      ["a", "b", "c"].map((id) => ({ attributes: [], id, name: id })),
    );
    const answers = await service.read({
      queries: ["01", "02", "03"].map((month) => ({
        grouping: { facets: ["month"] },
        pagination: PAGE,
        path: [`month/month-2026-${month}`],
      })),
    });

    expect(
      answers.map(({ eventPage }) => [
        eventPage?.totalCount,
        ...(eventPage?.nodes.map(({ id }) => id) ?? []),
      ]),
    ).toStrictEqual([[2, "a", "b"], [0], [2, "c", "a"]]);
    expect(compile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ grouping: [] }),
    );
    expect(events["query"]).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ sql: "0" }),
    );
    expect(events["findRecords"]).toHaveBeenCalledExactlyOnceWith(
      ["a", "b", "c"],
      expect.any(Object),
    );
  });

  it("measures the whole set as one group, its values under the names asked", async () => {
    expect.hasAssertions();

    const { compile, events, service } = await create(() => [
      { duration: 90, events: 3, "first-start": null, path: 0 },
    ]);
    const [answer] = await service.read({
      metrics: ["events", "first-start", "total-duration"],
      queries: [{ pagination: PAGE }],
    });

    expect(answer?.eventPage).toBeNull();
    expect(answer?.groupPage).toStrictEqual({
      nodes: [
        {
          facets: [],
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
      { distinct_start: 4, k0: "month-2026-03", path: 0, total: 7 },
    ]);
    const [answer] = await service.read({
      queries: [
        {
          grouping: { facets: ["month"] },
          pagination: PAGE,
          selecting: { attributes: ["start"] },
          sorting: { facets: [{ field: "name", order: SortOrder.ASCENDING }] },
        },
      ],
    });

    expect(answer?.eventPage).toBeNull();
    expect(answer?.groupPage).toStrictEqual({
      nodes: [
        {
          facets: [{ key: "month-2026-03", label: "March 2026" }],
          values: [{ field: "start", value: 4 }],
        },
      ],
      pageInfo: { count: 1, page: 1, size: 100 },
      totalCount: 7,
    });
    expect(events["findRecords"]).not.toHaveBeenCalled();
  });

  it("keys every grouping facet, an unmatched one as Other", async () => {
    expect.hasAssertions();

    const { service } = await create(() => [
      { k0: "month-2026-03", k1: "", path: 0, total: 1 },
    ]);
    const [answer] = await service.read({
      queries: [{ grouping: { facets: ["month", "year"] }, pagination: PAGE }],
    });

    expect(answer?.groupPage?.nodes[0]?.facets).toStrictEqual([
      { key: "month-2026-03", label: "March 2026" },
      { key: null, label: "Other" },
    ]);
  });
});
