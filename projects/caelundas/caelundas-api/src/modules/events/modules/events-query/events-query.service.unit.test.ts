import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../testing/tags/tag-index";
import { EventFilterSqlService } from "../../../filtering/modules/event-filter-sql/event-filter-sql.service";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { MeasureSqlService } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupingPeriodsService } from "../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingSqlService } from "../grouping/modules/grouping-sql/grouping-sql.service";
import { SortingService } from "../sorting/sorting.service";

import { EventsQueryService } from "./events-query.service";
import { EventsSpanService } from "./modules/events-span/events-span.service";
import { GroupOrderService } from "./modules/group-order/group-order.service";

import type { TagIndex } from "../../../tags/tags.types";
import type { EventsQuery, EventsQueryGroup } from "./events-query.types";

const PROVIDERS = [
  ...TAGS_PROVIDERS,
  EventsSpanService,
  GroupingPeriodsService,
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

const BY_MONTH: EventsQueryGroup = {
  days: false,
  isSpanned: false,
  level: { field: "month", tags: [] },
};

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

/** The graph the tag clauses read. */
async function createIndex(): Promise<TagIndex> {
  return createTagIndex([
    {
      children: [{ id: "mars", key: "planet_mars", name: "Mars" }],
      id: "planet",
      key: "planet",
      name: "Planet",
    },
  ]);
}

/** A read of the first page of every event, but for `fields`. */
async function query(fields: Partial<EventsQuery> = {}): Promise<EventsQuery> {
  return {
    catalog: createSeedCatalog(),
    columns: [],
    dates: null,
    filter: null,
    group: null,
    groupSort: [],
    index: await createIndex(),
    measures: [],
    page: { limit: 10, page: 1 },
    ranks: {
      prefixes: new Map([["planet", "planet_"]]),
      ranks: new Map([["planet_mars", 0]]),
    },
    sort: [],
    spanDates: null,
    spans: [],
    tags: [],
    zone: "first",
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
        "where e.end_local_day >= $1::date and e.start_local_day <= $2::date and e.name = 'Watch'",
      );
      expect(parameters).toStrictEqual(["2026-03-01", "2026-03-31"]);

      const all = service.match({ dates: null, filter: null, index }, []);

      expect(all).toMatchObject({ narrowed: false });
      expect(all.sql).not.toContain(" where ");
    });
  });

  describe("compile", () => {
    it("reads the filter once, and no links while no clause reads tags", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(await query({ dates: null }));

      expect(count(sql, "matched as materialized")).toBe(1);
      expect(sql).not.toContain("links as");
    });

    it("pages the events in SQL, a place past the last page reading as it", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({ page: { limit: 5, page: 3 } }),
      );

      expect(sql).toContain("order by o.start, o.name, o.id limit 15)");
      expect(sql).toContain(
        "least(10, floor(greatest(d.total - 1, 0) / 5) * 5)",
      );
      expect(sql).toContain("cast('event' as text) as part");
    });

    it("places each event once for the sort, over the matched links", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({
          dates: ["2026-03-01", "2026-03-31"],
          sort: [{ direction: "desc", key: "tag", tag: "planet" }],
        }),
      );

      expect(sql).toContain("links as materialized (");
      expect(sql).toContain("l.calendar_event_id in (select id from matched)");
      expect(count(sql, "placed as (")).toBe(1);
      expect(sql).toContain("order by o.o0 desc, o.start, o.name, o.id");
    });

    it("keys each group and the whole set, header last", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(await query({ group: BY_MONTH }));

      expect(sql).toContain("'=' || coalesce(g.group_key, '') as k");
      expect(sql).toContain("cast('' as text) as k");
      expect(sql.lastIndexOf("cast('header' as text)")).toBeGreaterThan(
        sql.lastIndexOf("cast('group' as text)"),
      );
    });

    it("ranks and pages the groups by the events' own page rule", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({
          group: { ...BY_MONTH, days: true },
          page: { limit: 3, page: 2 },
        }),
      );

      expect(sql).toContain("ranked as materialized (");
      // A top-n over the groups costs 10 MB of the query's cap.
      expect(sql).toContain(") as p from ranked o), page as (");
      expect(sql).not.toContain("top as (");
      expect(sql).toContain(
        "page as (select n.id, n.p from numbered n cross join totals d where n.p > least(3, floor(greatest(d.total - 1, 0) / 3) * 3)",
      );
      expect(sql).toContain("where m.k = '' or p.id is not null");
      expect(sql).toContain("from keyed m join page p on p.id = m.k");
    });

    it("counts each group's days and places its tags in the same statement", async () => {
      expect.hasAssertions();

      const service = await create();
      const measures = [...createSeedCatalog().measures.values()];
      const { columns, sql } = service.compile(
        await query({
          columns: ["name", "start"],
          group: {
            days: true,
            isSpanned: true,
            level: { field: "during_month", tags: [] },
          },
          measures,
          sort: [{ direction: "asc", key: "tag", tag: "planet" }],
          spanDates: ["2026-03-01", "2026-03-31"],
          tags: ["planet"],
        }),
      );

      expect(sql).toContain("cast('day' as text) as part");
      expect(columns.has("place:planet")).toBe(true);
      expect(columns.has("tag:planet")).toBe(true);
      expect(count(sql, "matched as materialized")).toBe(1);
    });

    it("shadows the links for a level over tags", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(
        await query({
          group: {
            days: false,
            isSpanned: false,
            level: { field: "tag:*", tags: ["planet"] },
          },
        }),
      );

      expect(sql).toContain("calendar_event_tags as (select * from links)");
    });

    it("takes the dataset's zone alone for a summary of it all", async () => {
      expect.hasAssertions();

      const service = await create();
      const { sql } = service.compile(await query({ zone: "primary" }));

      expect(sql).not.toContain("select o.timezone");
      expect(sql).toContain("group by e.timezone");
    });
  });

  describe("compileFacets", () => {
    it("narrows the links to the matched events only when narrowed", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createIndex();
      const narrowed = service.compileFacets(
        ["2026-03-01", "2026-03-31"],
        null,
        index,
      );
      const all = service.compileFacets(null, null, index);

      expect(narrowed.sql).toContain("in (select id from matched)");
      expect(narrowed.parameters).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(all.sql).not.toContain("matched");
      expect(all.parameters).toStrictEqual([]);
    });
  });
});
