import { describe, expect, it } from "vitest";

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
import { EventFilterCalendarFieldsService } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterSqlService } from "../../../filtering/modules/event-filter-sql/event-filter-sql.service";
import { EventFilterValuesService } from "../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { MeasureSqlService } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupingSqlService } from "../grouping/modules/grouping-sql/grouping-sql.service";
import { SortingService } from "../sorting/sorting.service";

import { EventsQueryService } from "./events-query.service";
import { EventsSpanService } from "./modules/events-span/events-span.service";
import { GroupOrderService } from "./modules/group-order/group-order.service";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { EventsQuery } from "./events-query.types";

const PROVIDERS = [
  ...ATTRIBUTES_PROVIDERS,
  EventFilterCalendarFieldsService,
  EventFilterNumbersService,
  EventFilterTimeKeysService,
  EventFilterValuesService,
  EventsSpanService,
  FilteringService,
  GroupingSqlService,
  MeasureSqlService,
  SortingService,
  GroupingService,
  GroupOrderService,
  { provide: MeasuresService, useValue: createMeasuresService() },
  {
    provide: EventFilterSqlService,
    useValue: {
      compile: (filter: unknown): null | string =>
        filter === null ? null : "e.name = 'Watch'",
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

  describe("match", () => {
    it("bounds the events by the local days and the filter, when given", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createIndex();
      const parameters: unknown[] = [];
      const matched = service.match(
        {
          dates: ["2026-03-01", "2026-03-31"],
          filter: { combinator: "and", groups: [], rules: [] },
          index,
        },
        parameters,
      );

      expect(matched.narrowed).toBe(true);
      expect(matched.sql).toContain(
        `where e.end_local_day >= cast('2026-03-01' as date) and e.start_local_day <= cast('2026-03-31' as date) and e.name = 'Watch'`,
      );
      expect(parameters).toStrictEqual([]);

      const all = service.match({ dates: null, filter: null, index }, []);

      expect(all).toMatchObject({ narrowed: false });
      expect(all.sql).not.toContain(" where ");
    });
  });

  describe("compile", () => {
    it("reads the filter once, and no links while no clause reads attributes", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(await query({ dates: null }));

      expect(count(sql, "filtering as materialized")).toBe(1);
      expect(sql).not.toContain("calendar_event_attributes");
      expect(sql).not.toContain("grouping as");
      expect(sql).not.toContain("measures as");
    });

    it("pages the events in SQL, a place past the last page reading as it", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({ page: { page: 3, size: 5 } }),
      );

      expect(sql).toContain(
        "order by start, name, id limit 5 offset cast(least(10, floor(greatest((select count(*) from sorting) - 1, 0) / 5) * 5) as bigint))",
      );
      // A window over every event would hold them all.
      expect(sql).not.toContain("over (");
    });

    it("places each event once for the sort, over the matched links", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({
          dates: ["2026-03-01", "2026-03-31"],
          sort: [{ attribute: "body", direction: "desc", kind: "attribute" }],
        }),
      );

      expect(sql).toContain(
        "l.calendar_event_id in (select id from filtering)",
      );
      expect(count(sql, "as place0")).toBe(1);
      expect(sql).toContain("order by o0 desc, start, name, id");
    });

    it("keys each group, and measures the whole set as one with none", async () => {
      expect.hasAssertions();

      const service = await create();
      const metrics = seedMetrics(createSeedCatalog(), "events");
      const grouped = service.compile(
        await query({ grouping: BY_MONTH, metrics }),
      );
      const whole = service.compile(await query({ metrics }));

      expect(grouped.sql).toContain("coalesce(g0.group_key, '') as k0");
      expect(whole.sql).not.toContain("k0");
      expect(whole.sql).not.toContain("sorting as");
      expect(whole.sql).toContain("select * from metrics");
    });

    it("sorts and pages the groups by the events' own page rule", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({ grouping: BY_MONTH, page: { page: 2, size: 3 } }),
      );

      expect(sql).toContain("sorting as (");
      expect(sql).toContain(
        "limit 3 offset cast(least(3, floor(greatest((select count(*) from sorting) - 1, 0) / 3) * 3) as bigint))",
      );
      // No metric is asked, so no CTE computes one.
      expect(sql).not.toContain("metrics as");
    });

    it("evaluates every level, its attributes and places in the same statement", async () => {
      expect.hasAssertions();

      const service = await create();
      const metrics = [...createSeedCatalog().metrics.values()];
      const { sql } = service.compile(
        await query({
          attributes: ["body"],
          columns: ["name", "start"],
          grouping: [
            { attributes: [], field: "month" },
            { attributes: [], field: "end_day" },
          ],
          metrics,
          sort: [{ attribute: "body", direction: "asc", kind: "attribute" }],
          spanDates: ["2026-03-01", "2026-03-31"],
        }),
      );

      expect(sql).toContain("group by k0, k1");
      expect(sql).toContain("s.span_start as ss, s.span_end as se");
      expect(sql).toContain('as "place0"');
      expect(sql).toContain('as "distinct_attribute0"');
      expect(count(sql, "filtering as materialized")).toBe(1);
    });

    it("reads a level over attributes from the filtered events' links", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({
          dates: ["2026-03-01", "2026-03-31"],
          grouping: [{ attributes: ["body"], field: "attribute:*" }],
        }),
      );

      expect(sql).toContain(
        "l.calendar_event_id in (select id from filtering)) l join attribute_trees t",
      );
    });

    it("writes the zone in, quoted, as DuckDB types no column over a bound one", async () => {
      expect.hasAssertions();

      const service = await create();
      const { parameters, sql } = service.compile(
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
    ["events", {}, ["start", "name", "id"]],
    [
      "events sorted by their name",
      { sort: [{ direction: "desc", kind: "name" }] },
      ["o0 desc", "start", "name", "id"],
    ],
    [
      "groups",
      { grouping: BY_MONTH },
      ["o0 asc nulls last", "o1 asc nulls last", "k0"],
    ],
    [
      "groups of two levels",
      { grouping: [...BY_MONTH, ...BY_MONTH] },
      [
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
      ["1"],
    ],
  ])(
    "gives the statement of %s a final sort no two rows tie on",
    async (_, fields, sort) => {
      expect.hasAssertions();

      const service = await create();
      const statement = service.compile(await query(fields));

      expect(statement.sort).toStrictEqual(sort);
      // The sort is left to `AnalyticalIngestService.query` to append.
      expect(statement.sql).not.toMatch(/order by [^()]*$/u);
    },
  );

  describe("compileAttributeCounts", () => {
    it("sorts the counts by their attribute, one row each", async () => {
      expect.hasAssertions();

      const service = await create();
      const statement = service.compileAttributeCounts(
        null,
        null,
        await createIndex(),
      );

      expect(statement.sort).toStrictEqual(["attribute_id"]);
    });

    it("narrows the links to the matched events only when narrowed", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createIndex();
      const narrowed = service.compileAttributeCounts(
        ["2026-03-01", "2026-03-31"],
        null,
        index,
      );
      const all = service.compileAttributeCounts(null, null, index);

      expect(narrowed.sql).toContain("in (select id from filtering)");
      expect(narrowed.sql).toContain("cast('2026-03-01' as date)");
      expect(narrowed.parameters).toStrictEqual([]);
      expect(all.sql).not.toContain("filtering");
      expect(all.parameters).toStrictEqual([]);
    });
  });
});
