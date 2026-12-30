import { Injectable } from "@nestjs/common";

import { QuerySqlGroupingService } from "@codebase/persistence";

import {
  EVENT_COLUMNS_SQL,
  EVENT_LINKS_SQL,
} from "../../../filtering/filtering.constants";
import { FilteringService } from "../../../filtering/filtering.service";
import { EventsBinder } from "../../../filtering/modules/events-binder/events-binder.entities";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { MeasureSqlService } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { GroupingMapService } from "../grouping/modules/grouping-map/grouping-map.service";
import { SortingService } from "../sorting/sorting.service";

import { SPAN_AGGREGATES, toClampedOffsetSql } from "./events-query.constants";
import { EventPageService } from "./modules/event-page/event-page.service";
import { EventsSpanService } from "./modules/events-span/events-span.service";
import { GroupOrderService } from "./modules/group-order/group-order.service";

import type {
  CatalogMeasure,
  CatalogMetric,
} from "../../../metrics/modules/measures/measures.types";
import type { Page } from "../pagination/pagination.types";
import type { OrderKey } from "../sorting/sorting.types";
import type {
  EventsClauses,
  EventsNarrowing,
  EventsQuery,
  EventsStatement,
  GroupsContext,
  SpannedClauses,
} from "./events-query.types";
import type { AnalyticalSort } from "@codebase/persistence";

/**
 * Compiles a calendar events read to one statement over the analytical tables:
 * a page of events through the shared builder, else a CTE an input, filtering,
 * grouping, measures, metrics, sorting, then a page a path.
 */
@Injectable()
export class EventsQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventPageService: EventPageService,
    private readonly eventsSpanService: EventsSpanService,
    private readonly filteringService: FilteringService,
    private readonly groupingMapService: GroupingMapService,
    private readonly groupOrderService: GroupOrderService,
    private readonly measuresService: MeasuresService,
    private readonly measureSqlService: MeasureSqlService,
    private readonly querySqlGroupingService: QuerySqlGroupingService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** `filtering`: the events kept under each path, each with the columns. */
  private async compileFiltering(
    { index, ...query }: EventsNarrowing,
    binder: EventsBinder,
    columns: readonly string[] = [],
  ): Promise<string> {
    const { condition, join, path } = await this.filteringService.compile(
      query,
      index,
      binder,
    );
    const selected = [EVENT_COLUMNS_SQL, `${path} as path`, ...columns];

    return `filtering as materialized (select ${selected.join(", ")} from events e${binder.joins("e.id")}${join} where ${condition})`;
  }

  /**
   * `grouping`: the filtered events, each beside every combination of its
   * facets' keys, with what the measures read of it.
   */
  private compileGrouping(
    query: EventsQuery,
    context: GroupsContext,
    spanned: SpannedClauses,
  ): string {
    const { grouping, index } = query;
    const map = this.groupingMapService.mapOf(grouping, index, context.binder);
    const headings = grouping.map(({ field }, at) =>
      this.querySqlGroupingService.compileHeadingJoin(field, {
        alias: `g${String(at)}`,
        binder: context.binder,
        map,
      }),
    );
    const columns = [
      "e.*",
      this.eventsSpanService.compileInstants(),
      ...headings.map(
        ({ slug }, at) => `coalesce(${slug}, '') as k${String(at)}`,
      ),
      ...spanned.columns,
    ];
    const joins = headings.map(({ join }) => join).join("");

    return `select ${columns.join(", ")} from ${map.items.from}${joins}${spanned.join}`;
  }

  /**
   * Every path's groups, its place their first key, then a page of each path's
   * own.
   */
  private compileGroups(
    query: EventsQuery,
    context: GroupsContext,
  ): EventsClauses {
    const { clauses, relation } = this.compileMeasured(query, context, null);
    const { sort, sql } = this.compileSorting(query, {
      places: context.places,
      relation,
    });
    const pages = query.paths.map((_path, at) =>
      this.compilePagination(query.page, sort, at),
    );

    return {
      sort: ["path", ...sort],
      sql: `, ${[...clauses, sql].join(", ")} select * from (${pages.join(" union all ")}) as pages`,
    };
  }

  /** What the sort and the measures read of each event's links, as columns. */
  private compileLinkColumns(
    { index, sort }: EventsQuery,
    measures: readonly CatalogMeasure[],
    binder: EventsBinder,
  ): { columns: string[]; places: ReadonlyMap<string, string> } {
    const placed = [...this.sortingService.placesOf(sort, index)].map(
      ([attribute, places], at) => ({
        attribute,
        name: `place${String(at)}`,
        places,
      }),
    );

    return {
      columns: [
        ...(measures.some(({ progressiveOnly }) => progressiveOnly)
          ? [this.measureSqlService.compileProgressive(index, binder)]
          : []),
        ...placed.map(
          ({ name, places }) =>
            `${binder.least(binder.links, places)} as ${name}`,
        ),
      ],
      places: new Map(placed.map(({ attribute, name }) => [attribute, name])),
    };
  }

  /**
   * `grouping`, `measures` and `metrics`: every path's groups, or with a `path`
   * the one group of its whole set, which an empty one has too.
   */
  private compileMeasured(
    query: EventsQuery,
    context: GroupsContext,
    path: null | number,
  ): { clauses: string[]; relation: string } {
    const { metrics } = context;
    const spanned = this.compileSpanned(query, context, path);
    const grouping = this.compileGrouping(query, context, spanned);
    const only = path === null ? "" : ` where e.path = ${String(path)}`;
    const keys =
      path === null
        ? ["path", ...query.grouping.map((_, at) => `k${String(at)}`)]
        : [];
    const measured = this.measureSqlService.compile({
      attributes: query.attributes,
      binder: context.binder,
      columns: query.columns,
      index: query.index,
      keys,
      measures: context.measures,
      places: context.places,
      sorts: new Set(query.sort.map(({ kind }) => kind)),
      spanLength: spanned.length,
      zone: context.zone,
    });
    const clauses = [
      `grouping as materialized (${grouping}${only})`,
      `measures as (${measured.sql})`,
    ];

    if (metrics.length === 0) return { clauses, relation: "measures" };

    const columns = [...keys, ...measured.carried];

    return {
      clauses: [
        ...clauses,
        `metrics as (${this.compileMetrics(query, metrics, columns)})`,
      ],
      relation: "metrics",
    };
  }

  /** `metrics`: each metric's expression over the columns of `measures`. */
  private compileMetrics(
    { catalog }: EventsQuery,
    metrics: readonly CatalogMetric[],
    columns: readonly string[],
  ): string {
    const expressions = metrics.map(({ expression, slug }) => {
      const value = this.measuresService.compileExpression(
        expression,
        catalog,
        (measure) => `"${measure.slug}"`,
      );

      // A metric named as the one measure it reads needs no alias.
      return value === `"${slug}"` ? value : `${value} as "${slug}"`;
    });

    return `select ${[...columns, ...expressions].join(", ")} from measures`;
  }

  /** The asked page of a path's rows of `sorting`, with the count of them. */
  private compilePagination(
    { page, size }: Page,
    sort: AnalyticalSort,
    path: number,
  ): string {
    const skipped = Math.min((page - 1) * size, Number.MAX_SAFE_INTEGER);
    const offset =
      page === 1
        ? ""
        : ` offset ${toClampedOffsetSql("kept", String(size), String(skipped))}`;

    return `(with kept as (select * from sorting where path = ${String(path)}) select *, (select count(*) from kept) as total from kept order by ${sort.join(", ")} limit ${String(size)}${offset})`;
  }

  /** `sorting`: the groups of `relation`, with what orders them. */
  private compileSorting(
    query: EventsQuery,
    source: Readonly<{
      places: ReadonlyMap<string, string>;
      relation: string;
    }>,
  ): EventsClauses {
    const { keys, labelled } = this.groupOrderService.compile({
      grouping: query.grouping,
      index: query.index,
      places: source.places,
      sort: query.sort,
    });
    const from =
      labelled.length === 0
        ? source.relation
        : `(select *, ${labelled.join(", ")} from ${source.relation}) as labelled`;
    const columns = keys.map(
      ({ expression }, at) => `${expression} as o${String(at)}`,
    );
    const sort: AnalyticalSort = [
      ...keys.map(
        ({ direction }: OrderKey, at) =>
          `o${String(at)} ${direction} nulls last`,
      ),
      // The groups' keys, which together name one row.
      ...query.grouping.slice(0, -1).map((_, at) => `k${String(at)}`),
      `k${String(query.grouping.length - 1)}`,
    ];

    return {
      sort,
      sql: `sorting as (select *, ${columns.join(", ")} from ${from})`,
    };
  }

  /**
   * The measured span, when a measure reads it: the columns and join
   * `grouping` takes, and the length a whole set of no event reads.
   */
  private compileSpanned(
    query: EventsQuery,
    context: GroupsContext,
    path: null | number,
  ): SpannedClauses {
    if (
      !context.measures.some(({ aggregate }) => SPAN_AGGREGATES.has(aggregate))
    ) {
      return { columns: [], join: "", length: "0" };
    }

    const days = this.eventsSpanService.compileDays(
      query.spanDates,
      path,
      context.binder,
    );
    const span = this.eventsSpanService.compileSpan(days, context.zone);

    // Dates are one row for all, and so are one path's days.
    const isShared = query.spanDates !== null || path !== null;

    return {
      columns: ["s.span_start as ss, s.span_end as se"],
      join: isShared
        ? ` cross join ${span} as s`
        : ` join ${span} as s on s.path = e.path`,
      length:
        path === null
          ? "0"
          : `(select s.span_end - s.span_start from ${span} s)`,
    };
  }

  /** Each path's whole set, one row even of no event. */
  private compileWholes(
    query: EventsQuery,
    context: GroupsContext,
  ): EventsClauses {
    const wholes = query.paths.map((_path, at) => {
      const measured = this.compileMeasured(query, context, at);

      return `(with ${measured.clauses.join(", ")} select ${String(at)} as path, * from ${measured.relation})`;
    });

    return {
      sort: ["path"],
      sql: ` select * from (${wholes.join(" union all ")}) as wholes`,
    };
  }

  /** The metrics each group reads: the selected, then any only sorted by. */
  private listMetrics(query: EventsQuery): CatalogMetric[] {
    const sorted = query.sort.flatMap((facet) =>
      facet.kind === "metric" ? [facet.metric] : [],
    );

    return [
      ...new Map(
        [...query.metrics, ...sorted].map((metric) => [metric.slug, metric]),
      ).values(),
    ];
  }

  // 🌎 Public Methods

  /**
   * One statement, each path's rows by its `path`: a row a group of the page,
   * one row for the whole set when only metrics are read, or a row an event.
   */
  public async compile(query: EventsQuery): Promise<EventsStatement> {
    const ungrouped = query.grouping.length === 0;

    if (ungrouped && query.metrics.length === 0) {
      return this.eventPageService.compile(query);
    }

    // The whole set is one row, which no sort orders.
    const read = ungrouped ? { ...query, sort: [] } : query;
    const binder = new EventsBinder(query.dates);
    const metrics = this.listMetrics(read);
    const measures = this.measuresService.collectMeasures(
      metrics,
      read.catalog,
    );
    const { columns, places } = this.compileLinkColumns(read, measures, binder);
    const filtering = await this.compileFiltering(query, binder, columns);
    const context: GroupsContext = {
      binder,
      measures,
      metrics,
      places,
      // DuckDB loses every column's type over a bound zone, so it is written in.
      zone: `'${query.zone.replaceAll("'", "''")}'`,
    };
    const { sort, sql } = ungrouped
      ? this.compileWholes(read, context)
      : this.compileGroups(read, context);

    return {
      parameters: [...binder.parameters],
      sort,
      sql: `with ${[...binder.expressions, filtering].join(", ")}${sql}`,
    };
  }

  /** The events meeting the filter that hold each attribute, by its id. */
  public async compileAttributeCounts(
    query: Pick<EventsQuery, "dates" | "filter" | "index">,
  ): Promise<EventsStatement> {
    const counts = "select l.attribute_id, count(*) as count from";
    const sort: AnalyticalSort = ["attribute_id"];

    // Unfiltered, every link counts, so the events need not be read.
    if (query.dates === null && query.filter === null) {
      return {
        parameters: [],
        sort,
        sql: `${counts} calendar_event_attributes l group by 1`,
      };
    }

    const binder = new EventsBinder(query.dates);
    const filtering = await this.compileFiltering(query, binder);

    return {
      parameters: [...binder.parameters],
      sort,
      sql: `with ${[...binder.expressions, filtering].join(", ")} ${counts} filtering e ${EVENT_LINKS_SQL} group by 1`,
    };
  }
}
