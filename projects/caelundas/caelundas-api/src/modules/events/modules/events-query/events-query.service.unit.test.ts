import { describe, expect, it } from "vitest";

import {
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTES_PROVIDERS,
  createAttributeIndex,
} from "../../../../../testing/attributes/attribute-index";
import {
  createMeasuresService,
  createSeedCatalog,
  seedMetrics,
} from "../../../../../testing/metrics/metric-catalog";
import { FilteringService } from "../../../filtering/filtering.service";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { MeasureSqlService } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupingMapService } from "../grouping/modules/grouping-map/grouping-map.service";
import { SortingService } from "../sorting/sorting.service";

import { EventsQueryService } from "./events-query.service";
import { EventPageService } from "./modules/event-page/event-page.service";
import { EventsSpanService } from "./modules/events-span/events-span.service";
import { GroupOrderService } from "./modules/group-order/group-order.service";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { EventsQuery } from "./events-query.types";
import type { QuerySqlMap } from "@codebase/persistence";

const PROVIDERS = [
  ...ATTRIBUTES_PROVIDERS,
  EventsSpanService,
  GroupingMapService,
  MeasureSqlService,
  SortingService,
  GroupingService,
  GroupOrderService,
  EventPageService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
  { provide: MeasuresService, useValue: createMeasuresService() },
  {
    provide: FilteringService,
    useValue: {
      build: async (
        _index: unknown,
        _binder: unknown,
        run: (map: QuerySqlMap) => Promise<unknown>,
      ): Promise<unknown> =>
        run({
          items: { from: "", id: "" },
          read: () => undefined,
          ties: ["e.id"],
        }),
      compile: async ({
        filter,
        paths = [],
      }: Partial<EventsQuery>): Promise<unknown> => {
        await Promise.resolve();

        return {
          condition: filter === null ? "true" : "e.name = 'Watch'",
          join: paths.length > 1 ? " cross join opened" : "",
          path: paths.length > 1 ? "opened.path" : "0",
        };
      },
    },
  },
];

const BY_MONTH = [{ attributes: [], field: "month" }];

/** How often `part` is in `sql`. */
function count(sql: string, part: string): number {
  return sql.split(part).length - 1;
}

/** The service under test, its clause compilers real. */
async function create(): Promise<EventsQueryService> {
  const { instance } = await buildTestingModule(EventsQueryService, {
    providers: [...PROVIDERS],
  });

  return instance;
}

/** The graph the attribute clauses read. */
async function createIndex(): Promise<AttributeIndex> {
  return createAttributeIndex([
    {
      children: [{ id: "mars", key: "body_mars", name: "Mars" }],
      id: "body",
      key: "body",
      name: "Body",
    },
  ]);
}

/** A read of the first page of every event, but for `fields`. */
async function query(fields: Partial<EventsQuery> = {}): Promise<EventsQuery> {
  return {
    attributes: [],
    catalog: createSeedCatalog(),
    columns: [],
    dates: null,
    filter: null,
    grouping: [],
    index: await createIndex(),
    metrics: [],
    page: { page: 1, size: 10 },
    paths: [[]],
    sort: [],
    spanDates: null,
    zone: "UTC",
    ...fields,
  };
}

describe(EventsQueryService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventsQueryService, {
      providers: [...PROVIDERS],
    });

    expect(instance).toBeInstanceOf(EventsQueryService);
  });

  describe("compile", () => {
    it("reads the events of the days, then those the filter keeps", async () => {
      expect.hasAssertions();

      const service = await create();
      const { parameters, sql } = await service.compile(
        await query({
          dates: ["2026-03-01", "2026-03-31"],
          filter: { and: [] },
          grouping: BY_MONTH,
        }),
      );

      expect(sql).toContain(
        "from calendar_events e where e.end_local_day >= cast('2026-03-01' as date) and e.start_local_day <= cast('2026-03-31' as date)), filtering as materialized (",
      );
      expect(sql).toContain("from events e where e.name = 'Watch')");
      expect(parameters).toStrictEqual([]);
    });

    it("reads the filter once, and no links while no clause reads attributes", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = await service.compile(
        await query({ grouping: BY_MONTH }),
      );

      expect(count(sql, "filtering as materialized")).toBe(1);
      expect(sql).not.toContain("calendar_event_attributes");
    });

    it("leaves a page of events to the shared builder", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sort, sql } = await service.compile(await query());

      expect(sql).toContain('"pagination" as');
      expect(sql).not.toContain("filtering");
      expect(sort).toStrictEqual([`p."path"`, `p."position"`, `p."id"`]);
    });

    it("places each event once for the sort of groups, over the named links", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = await service.compile(
        await query({
          dates: ["2026-03-01", "2026-03-31"],
          grouping: BY_MONTH,
          sort: [{ attribute: "body", direction: "desc", kind: "attribute" }],
        }),
      );

      expect(sql).toMatch(/l\.attribute_id in \(\$\d+::text::uuid\)\)/u);
      expect(count(sql, "as place0")).toBe(1);
    });

    it("keys each group, and measures the whole set as one with none", async () => {
      expect.hasAssertions();

      const service = await create();
      const metrics = seedMetrics(createSeedCatalog(), "events");
      const grouped = await service.compile(
        await query({ grouping: BY_MONTH, metrics }),
      );
      const whole = await service.compile(await query({ metrics }));

      expect(grouped.sql).toContain("as text), 1, 7) end::text, '') as k0");
      expect(whole.sql).not.toContain("k0");
      expect(whole.sql).not.toContain("sorting as");
      expect(whole.sql).toContain("select 0 as path, * from metrics");
    });

    it("groups every path's events at once, then pages each path's own", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = await service.compile(
        await query({
          grouping: BY_MONTH,
          metrics: [...createSeedCatalog().metrics.values()],
          paths: [[{ field: "body", value: "mars" }], [], []],
        }),
      );

      expect(count(sql, "filtering as materialized")).toBe(1);
      expect(count(sql, "grouping as materialized")).toBe(1);
      expect(sql).toContain("opened.path as path");
      expect(sql).toContain("from events e cross join opened where true");
      expect(sql).toContain("group by path, k0");
      // Each path is measured over its own days.
      expect(sql).toContain("from filtering m group by m.path)");
      expect(sql).toContain("as s on s.path = e.path");

      for (const path of [0, 1, 2]) {
        expect(sql).toContain(`from sorting where path = ${path})`);
      }
    });

    it("sorts and pages the groups by the events' own page rule", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = await service.compile(
        await query({ grouping: BY_MONTH, page: { page: 2, size: 3 } }),
      );

      expect(sql).toContain("sorting as (");
      expect(sql).toContain(
        "limit 3 offset cast(least(3, floor(greatest((select count(*) from kept) - 1, 0) / 3) * 3) as bigint))",
      );
      // No metric is asked, so no CTE computes one.
      expect(sql).not.toContain("metrics as");
    });

    it("evaluates every facet, its attributes and places in the same statement", async () => {
      expect.hasAssertions();

      const service = await create();
      const metrics = [...createSeedCatalog().metrics.values()];
      const { sql } = await service.compile(
        await query({
          attributes: ["body"],
          columns: ["name", "start"],
          grouping: [
            { attributes: [], field: "month" },
            { attributes: [], field: "end-day" },
          ],
          metrics,
          sort: [{ attribute: "body", direction: "asc", kind: "attribute" }],
          spanDates: ["2026-03-01", "2026-03-31"],
        }),
      );

      expect(sql).toContain("group by path, k0, k1");
      expect(sql).toContain("s.span_start as ss, s.span_end as se");
      expect(sql).toContain('as "place0"');
      expect(sql).toContain('as "distinct_attribute0"');
      expect(count(sql, "filtering as materialized")).toBe(1);
    });

    it("reads a facet over attributes from the links to them alone", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = await service.compile(
        await query({
          dates: ["2026-03-01", "2026-03-31"],
          grouping: [{ attributes: ["mars"], field: "attribute:*" }],
        }),
      );

      expect(count(sql, "calendar_event_attributes")).toBe(1);
      expect(sql).toMatch(
        /links as \(select [^)]* where l\.attribute_id in \(\$\d+::text::uuid\)\)/u,
      );
    });

    it("writes the zone in, quoted, as DuckDB types no column over a bound one", async () => {
      expect.hasAssertions();

      const service = await create();
      const { parameters, sql } = await service.compile(
        await query({
          columns: ["start"],
          grouping: BY_MONTH,
          zone: "Etc/O'Clock",
        }),
      );

      expect(parameters).toStrictEqual([]);
      expect(sql).toContain("timezone('Etc/O''Clock',");
    });
  });

  it.each<[string, Partial<EventsQuery>, string[]]>([
    [
      "groups",
      { grouping: BY_MONTH },
      ["path", "o0 asc nulls last", "o1 asc nulls last", "k0"],
    ],
    [
      "groups of two facets",
      { grouping: [...BY_MONTH, ...BY_MONTH] },
      [
        "path",
        "o0 asc nulls last",
        "o1 asc nulls last",
        "o2 asc nulls last",
        "o3 asc nulls last",
        "k0",
        "k1",
      ],
    ],
    [
      "the whole set",
      { metrics: seedMetrics(createSeedCatalog(), "events") },
      ["path"],
    ],
  ])(
    "gives the statement of %s a final sort no two rows tie on",
    async (_, fields, sort) => {
      expect.hasAssertions();

      const service = await create();
      const statement = await service.compile(await query(fields));

      expect(statement.sort).toStrictEqual(sort);
      // The sort is left to `AnalyticalIngestService.query` to append.
      expect(statement.sql).not.toMatch(/order by [^()]*$/u);
    },
  );

  describe("compileAttributeCounts", () => {
    it("sorts the counts by their attribute, one row each", async () => {
      expect.hasAssertions();

      const service = await create();
      const statement = await service.compileAttributeCounts({
        dates: null,
        filter: null,
        index: await createIndex(),
      });

      expect(statement.sort).toStrictEqual(["attribute_id"]);
    });

    it("narrows the links to the matched events only when narrowed", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createIndex();
      const narrowed = await service.compileAttributeCounts({
        dates: ["2026-03-01", "2026-03-31"],
        filter: null,
        index,
      });
      const all = await service.compileAttributeCounts({
        dates: null,
        filter: null,
        index,
      });

      expect(narrowed.sql).toContain(
        "from filtering e join calendar_event_attributes l",
      );
      expect(narrowed.sql).toContain("cast('2026-03-01' as date)");
      expect(narrowed.parameters).toStrictEqual([]);
      expect(all.sql).not.toContain("filtering");
      expect(all.parameters).toStrictEqual([]);
    });
  });
});
