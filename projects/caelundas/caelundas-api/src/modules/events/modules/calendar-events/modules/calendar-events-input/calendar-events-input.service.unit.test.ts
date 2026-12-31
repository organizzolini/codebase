import { BadRequestException } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import {
  FILTER_MAXIMUM_NODES,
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
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterMapService } from "../../../../../filtering/modules/event-filter-map/event-filter-map.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";

import { CalendarEventsInputService } from "./calendar-events-input.service";
import { CalendarEventsRootsService } from "./modules/calendar-events-roots/calendar-events-roots.service";

import type { AttributeSpec } from "../../../../../../../testing/attributes/attribute-index";
import type { Provider } from "@nestjs/common";

const ATTRIBUTES: AttributeSpec[] = [
  {
    children: [
      { id: "venus", key: "body-venus", name: "Venus", rank: 2 },
      { id: "mars", key: "body-mars", name: "Mars", rank: 1 },
    ],
    id: "body",
    key: "body",
    name: "Body",
    rank: 1,
  },
  {
    flags: { isFilterable: false, isGroupable: false },
    id: "blocked",
    key: "blocked",
    name: "Blocked",
    rank: 2,
  },
  {
    flags: { isSelectable: false },
    id: "no-select",
    key: "no-select",
    name: "NoSelect",
    rank: 3,
  },
  {
    flags: { isSortable: false },
    id: "no-sort",
    key: "no_sort",
    name: "NoSort",
    rank: 4,
  },
  {
    children: [
      {
        id: "struct-allowed",
        key: "structural_allowed",
        name: "Allowed",
        rank: 1,
      },
      {
        flags: { isFilterable: false, isGroupable: false },
        id: "struct-blocked",
        key: "structural_blocked",
        name: "BlockedChild",
        rank: 2,
      },
    ],
    flags: { isFilterable: false, isGroupable: false },
    id: "structural",
    key: "structural",
    name: "Structural",
    rank: 5,
  },
  {
    children: [{ id: "years", key: "duration-years", name: "Years", rank: 1 }],
    id: "duration",
    key: "duration",
    name: "Duration",
    rank: 6,
  },
];

/** The page every query asks for. */
const PAGE = { page: 1, size: 10 };

/** Builds CalendarEventsInputService with its real parsing dependencies. */
async function create(): Promise<CalendarEventsInputService> {
  const { instance } = await buildTestingModule(CalendarEventsInputService, {
    providers: providers(),
  });

  return instance;
}

/** A condition node. */
function on(field: string, operator: string, ...values: string[]): never {
  // Each test writes its operator as GraphQL sends it, lowercased.
  return { condition: { field, operator, values } } as never;
}

/** Providers wiring CalendarEventsInputService with its real parsing dependencies. */
function providers(): Provider[] {
  return [
    ...ATTRIBUTES_PROVIDERS,
    CalendarEventsRootsService,
    QueryPathsService,
    QueryRootsService,
    EventFilterValuesService,
    EventFilterMapService,
    EventFilterTimeKeysService,
    FilteringService,
    QuerySqlEntityService,
    QuerySqlFilteringService,
    GroupingService,
    PaginationService,
    SelectionService,
    SortingService,
    { provide: MeasuresService, useValue: createMeasuresService() },
  ];
}

describe(CalendarEventsInputService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsInputService, {
      providers: providers(),
    });

    expect(instance).toBeInstanceOf(CalendarEventsInputService);
  });

  it("reads Duration as an attribute field in a filter and a grouping, not as the column", async () => {
    expect.hasAssertions();

    const service = await create();
    const index = await createAttributeIndex(ATTRIBUTES);
    const parsed = service.parse(
      {
        queries: [
          {
            filtering: { root: on("duration", "is", "duration-years") },
            grouping: { facets: ["duration"] },
            pagination: PAGE,
          },
        ],
      },
      index,
      createSeedCatalog(),
    );

    expect(parsed.filter).toStrictEqual(on("duration", "is", "duration-years"));
    expect(parsed.grouping).toStrictEqual([
      { attributes: ["years"], field: "attribute:duration" },
    ]);
  });

  describe("parse", () => {
    it("refuses a query outside the shared schema", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parse = (query: unknown): unknown =>
        service.parse(
          { queries: [query] } as never,
          index,
          createSeedCatalog(),
        );
      const many = Array.from({ length: FILTER_MAXIMUM_NODES }, () =>
        on("hour", "is", "4"),
      );

      expect(() => parse({})).toThrow(BadRequestException);
      expect(() =>
        parse({ filtering: { root: { and: many } }, pagination: PAGE }),
      ).toThrow(`${FILTER_MAXIMUM_NODES} nodes`);
      expect(() => parse({ pagination: { page: 1, size: 1001 } })).toThrow(
        BadRequestException,
      );
      // Groups are small, so a page holds more of them.
      expect(
        parse({
          grouping: { facets: ["month"] },
          pagination: { page: 1, size: 25_000 },
        }),
      ).toMatchObject({ page: { page: 1, size: 25_000 } });
      expect(() =>
        parse({
          grouping: { facets: ["month"] },
          pagination: { page: 1, size: 25_001 },
        }),
      ).toThrow(BadRequestException);
      expect(() => parse({ pagination: PAGE, path: ["month/other"] })).toThrow(
        /deeper/u,
      );
    });

    it("measures over the date rule's days, though a time key bounds the read", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parsed = service.parse(
        {
          queries: [
            {
              filtering: {
                root: on("end-day", "is", "end-day-2026-04-02"),
              },
              pagination: PAGE,
            },
          ],
        },
        index,
        createSeedCatalog(),
      );

      expect(parsed.dates).toStrictEqual(["2026-04-02", "2026-04-02"]);
      expect(parsed.spanDates).toBeNull();
    });

    it("answers the facets after the path, its headings opened", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parsed = service.parse(
        {
          queries: [
            {
              filtering: { root: { or: [on("hour", "is", "4")] } },
              grouping: {
                facets: ["body", "month", "duration"],
              },
              pagination: PAGE,
              path: ["body/other", "month/month-2026-03"],
            },
          ],
        },
        index,
        createSeedCatalog(),
      );

      expect(parsed.grouping).toStrictEqual([
        { attributes: ["years"], field: "attribute:duration" },
      ]);
      expect(parsed.filter).toStrictEqual({ or: [on("hour", "is", "4")] });
      expect(parsed.paths).toStrictEqual([
        [
          { field: "body", value: "other" },
          { field: "month", value: "month-2026-03" },
        ],
      ]);
      expect(parsed.dates).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(() =>
        service.parse(
          {
            queries: [
              {
                grouping: { facets: ["body"] },
                pagination: PAGE,
                path: ["month/other"],
              },
            ],
          },
          index,
          createSeedCatalog(),
        ),
      ).toThrow(/not a heading of facet 1/u);
    });

    it("reads every query's path, and refuses one of another facet", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parse = (...paths: string[]): unknown =>
        service.parse(
          {
            queries: paths.map((path) => ({
              grouping: { facets: ["month", "body"] },
              pagination: PAGE,
              path: [path],
            })),
          },
          index,
          createSeedCatalog(),
        );

      expect(parse("month/month-2026-03", "month/month-2026-05")).toMatchObject(
        {
          dates: ["2026-03-01", "2026-05-31"],
          filter: null,
          paths: [
            [{ field: "month", value: "month-2026-03" }],
            [{ field: "month", value: "month-2026-05" }],
          ],
        },
      );
      expect(() => parse("month/month-2026-03", "body/body-mars")).toThrow(
        /not a heading of facet 1/u,
      );
    });

    it.each([
      ["events", ["month"], 4, 800, 801],
      ["events, one path", ["month"], 1, 1000, 1001],
      ["groups", ["month", "body"], 4, 25_000, 25_001],
    ])(
      "limits the page of several paths' %s",
      async (_name, facets, count, most, over) => {
        expect.hasAssertions();

        const service = await create();
        const index = await createAttributeIndex(ATTRIBUTES);
        const parse = (size: number): unknown =>
          service.parse(
            {
              queries: Array.from({ length: count }, (_, at) => ({
                grouping: { facets },
                pagination: { page: 1, size },
                path: [`month/month-2026-0${String(at + 1)}`],
              })),
            },
            index,
            createSeedCatalog(),
          );

        expect(parse(most)).toMatchObject({ page: { size: most } });
        expect(() => parse(over)).toThrow(BadRequestException);
      },
    );

    it("reads a filtering alone, as attributes takes it", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const read = service.readFiltering(
        { root: on("date", "between", "2026-03-01", "2026-03-31") },
        index,
      );

      expect(read.dates).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(service.readFiltering(null, index).filter).toBeNull();
    });

    it("refuses an ungrouped read of both events and metrics, sorting the whole set by any metric", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const catalog = createSeedCatalog();
      const sorting = {
        facets: [{ field: "events", order: SortOrder.ASCENDING }],
      };
      const parse = (
        metrics: string[],
        query: Record<string, unknown> = {},
      ): unknown =>
        service.parse(
          { metrics, queries: [{ pagination: PAGE, ...query }] },
          index,
          catalog,
        );

      expect(() =>
        parse(["events"], { selecting: { attributes: ["name"] } }),
      ).toThrow(/not both/u);
      expect(() => parse(["events"], { sorting })).not.toThrow();
      expect(() => parse([], { sorting })).toThrow(/Ungrouped/u);
      expect(() => parse(["no metric"])).toThrow(/slugs/u);
    });
  });

  describe("toGrouping", () => {
    it("rejects unknown facets, values and bare edges as facets, and blocked attributes", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const group = (...facets: string[]): unknown =>
        service.toGrouping(facets, index);

      expect(() => group("unknown")).toThrow(/Unknown grouping/u);
      expect(() => group("body-mars")).toThrow(/Unknown grouping/u);
      expect(() => group("start")).toThrow(/one of its steps/u);
      expect(() => group("body", "blocked")).toThrow(/isGroupable/u);
    });

    it("parses a field and a time step", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);

      // A field gives a group per value.
      expect(service.toGrouping(["body", "month"], index)).toStrictEqual([
        { attributes: ["mars", "venus"], field: "attribute:body" },
        { attributes: [], field: "month" },
      ]);
      // One with no values is a group of its own.
      expect(service.toGrouping(["no-sort"], index)).toStrictEqual([
        { attributes: ["no-sort"], field: "attribute:no-sort" },
      ]);
    });
  });

  describe("toSelection", () => {
    it("reads each name as a column or an attribute, beside the metrics", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parsed = service.toSelection(
        {
          metrics: ["events", "total-duration", "events"],
          selecting: ["duration", "body"],
        },
        index,
        createSeedCatalog(),
      );

      expect(parsed.names).toStrictEqual([
        "events",
        "total-duration",
        "duration",
        "body",
      ]);
      expect(parsed.columns).toStrictEqual(["duration"]);
      expect(parsed.attributes).toStrictEqual(["body"]);
      expect(parsed.metrics.map((metric) => metric.slug)).toStrictEqual([
        "events",
        "duration",
      ]);
    });

    it("rejects unknown and unselectable names, and a metric named as a column is", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const catalog = createSeedCatalog();
      const select = (selecting: string[], metrics: string[] = []): unknown =>
        service.toSelection({ metrics, selecting }, index, catalog);

      expect(() => select(["events"])).toThrow(/Unknown selection "events"/u);
      expect(() => select(["no-select"])).toThrow(/isSelectable/u);
      expect(() => select(["duration"], ["duration"])).toThrow(
        /total-duration/u,
      );
    });

    it("keeps eventSelection unconstrained when only metrics are selected", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parsed = service.toSelection(
        { metrics: ["events"], selecting: null },
        index,
        createSeedCatalog(),
      );

      expect(parsed.columns).toStrictEqual([]);
      expect(parsed.attributes).toStrictEqual([]);
      expect(parsed.eventSelection).toStrictEqual({
        attributePaths: null,
        columns: null,
      });
    });
  });
});
