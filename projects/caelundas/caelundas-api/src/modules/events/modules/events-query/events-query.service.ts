import { Injectable } from "@nestjs/common";

import { QuerySqlLevelService } from "@codebase/persistence";

import { toOverlapSql } from "../../../filtering/filtering.constants";
import { FilteringService } from "../../../filtering/filtering.service";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { MeasureSqlService } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { GroupingMapService } from "../grouping/modules/grouping-map/grouping-map.service";
import { SortingService } from "../sorting/sorting.service";

import {
  EVERY_LINK,
  FILTERED_LINKS,
  FILTERING_SELECT,
  SPAN_AGGREGATES,
  toClampedOffsetSql,
  toFacetCountsSql,
} from "./events-query.constants";
import { EventPageService } from "./modules/event-page/event-page.service";
import { EventsSpanService } from "./modules/events-span/events-span.service";
import { GroupOrderService } from "./modules/group-order/group-order.service";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { DateRange } from "../../../filtering/filtering.types";
import type {
  CatalogMeasure,
  CatalogMetric,
} from "../../../metrics/modules/measures/measures.types";
import type { MeasureSqlRelation } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.types";
import type { Page } from "../pagination/pagination.types";
import type { OrderKey } from "../sorting/sorting.types";
import type {
  EventsClauses,
  EventsMatch,
  EventsQuery,
  EventsStatement,
  EventsStatementContext,
  GroupsContext,
  SpannedClauses,
} from "./events-query.types";
import type { AnalyticalSort, QuerySqlNode } from "@codebase/persistence";

/**
 * Compiles a calendar events read to one statement over the analytical tables:
 * a page of events through the shared builder, else a CTE an input, filtering,
 * grouping, measures, metrics, sorting, pagination.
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
    private readonly querySqlLevelService: QuerySqlLevelService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What `grouping` selects of each event: its keys and what is measured. */
  private compileColumns(
    { index }: EventsQuery,
    { links, places }: GroupsContext,
    {
      columns,
      measures,
    }: Readonly<{
      columns: readonly string[];
      measures: readonly CatalogMeasure[];
    }>,
  ): string[] {
    const progressive = measures.some(({ progressiveOnly }) => progressiveOnly)
      ? [this.measureSqlService.compileProgressive(index, links)]
      : [];

    return [
      "e.*",
      this.eventsSpanService.compileInstants(),
      ...columns,
      ...progressive,
      ...[...places.values()].map((column) => `p.${column}`),
    ];
  }

  /**
   * `grouping`: the filtered events, each beside every combination of its
   * levels' keys, with what the measures read of it.
   */
  private compileGrouping(
    query: EventsQuery,
    measures: readonly CatalogMeasure[],
    context: GroupsContext,
  ): { length: string; sql: string } {
    const { grouping, index } = query;
    const spanned = this.compileSpanned(query, measures, context);
    const map = this.groupingMapService.mapOf({
      events: "filtering",
      grouping,
      index,
      links: context.links,
    });
    const headings = grouping.map(({ field }, at) =>
      this.querySqlLevelService.compileHeadingJoin(field, {
        alias: `g${String(at)}`,
        binder: context.binder,
        map,
      }),
    );
    const columns = this.compileColumns(query, context, {
      columns: [
        ...headings.map(
          ({ slug }, at) => `coalesce(${slug}, '') as k${String(at)}`,
        ),
        ...spanned.columns,
      ],
      measures,
    });
    const joins = headings.map(({ join }) => join).join("");

    return {
      length: spanned.length,
      sql: `select ${columns.join(", ")} from ${map.items.from}${joins}${spanned.join}${context.placed("e")}`,
    };
  }

  /**
   * Every group, or the one of the whole set, through `grouping`, `measures`
   * and `metrics`, then a page of them through `sorting` and `pagination`.
   */
  private compileGroups(
    query: EventsQuery,
    context: EventsStatementContext,
  ): EventsClauses {
    const metrics = this.listMetrics(query);
    const measures = this.measuresService.collectMeasures(
      metrics,
      query.catalog,
    );
    // DuckDB loses every column's type over a bound zone, so it is written in.
    const zone = `'${query.zone.replaceAll("'", "''")}'`;
    const grouped = this.compileGrouping(query, measures, { ...context, zone });
    const keys = query.grouping.map((_, at) => `k${String(at)}`);
    const measured = this.compileMeasures(query, measures, {
      ...context,
      spanLength: grouped.length,
      zone,
    });
    const relation = metrics.length > 0 ? "metrics" : "measures";
    const clauses = [
      `grouping as materialized (${grouped.sql})`,
      `measures as (${measured.sql})`,
      ...(metrics.length > 0
        ? [
            `metrics as (${this.compileMetrics(query, metrics, [...keys, ...measured.carried])})`,
          ]
        : []),
    ];

    // The whole set is one row, nothing to page: any column orders it.
    if (keys.length === 0) {
      return {
        sort: ["1"],
        sql: `, ${clauses.join(", ")} select * from ${relation}`,
      };
    }

    const sorted = this.compileSorting(query, {
      places: context.places,
      relation,
    });

    return { sort: sorted.sort, sql: `, ${clauses.join(", ")}, ${sorted.sql}` };
  }

  /** `measures`: each group of `grouping`, measured. */
  private compileMeasures(
    query: EventsQuery,
    measures: readonly CatalogMeasure[],
    context: GroupsContext & Readonly<{ spanLength: string }>,
  ): MeasureSqlRelation {
    return this.measureSqlService.compile({
      attributes: query.attributes,
      columns: query.columns,
      index: query.index,
      keys: query.grouping.map((_, at) => `k${String(at)}`),
      links: context.links,
      measures,
      places: context.places,
      sorts: new Set(query.sort.map(({ kind }) => kind)),
      spanLength: context.spanLength,
      zone: context.zone,
    });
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

  /**
   * `pagination`: the asked page of `sorting` in its order, with the count of
   * its rows.
   */
  private compilePagination(
    { page, size }: Page,
    sort: AnalyticalSort,
  ): string {
    const order = sort.join(", ");
    const skipped = Math.min((page - 1) * size, Number.MAX_SAFE_INTEGER);
    const offset =
      page === 1
        ? ""
        : ` offset ${toClampedOffsetSql("sorting", String(size), String(skipped))}`;

    return `pagination as (select *, (select count(*) from sorting) as total from sorting order by ${order} limit ${String(size)}${offset}) select * from pagination`;
  }

  /** `sorting` and `pagination` of the groups of `relation`. */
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
      sql: `sorting as (select *, ${columns.join(", ")} from ${from}), ${this.compilePagination(query.page, sort)}`,
    };
  }

  /**
   * The measured span, when a measure reads it: the columns and join
   * `grouping` takes, and the span's length.
   */
  private compileSpanned(
    query: EventsQuery,
    measures: readonly CatalogMeasure[],
    context: GroupsContext,
  ): SpannedClauses {
    if (!measures.some(({ aggregate }) => SPAN_AGGREGATES.has(aggregate))) {
      return { columns: [], join: "", length: "0" };
    }

    const days = this.eventsSpanService.compileDays(
      query.spanDates,
      "filtering",
      context.binder,
    );
    const span = this.eventsSpanService.compileSpan(days, context.zone);

    return {
      columns: ["s.span_start as ss, s.span_end as se"],
      join: ` cross join ${span} as s`,
      length: `(select s.span_end - s.span_start from ${span} s)`,
    };
  }

  /** The metrics each group reads: the selected, then any only sorted by. */
  private listMetrics(query: EventsQuery): CatalogMetric[] {
    const sorted = query.sort.flatMap((level) =>
      level.kind === "metric" ? [level.metric] : [],
    );

    return [
      ...new Map(
        [...query.metrics, ...sorted].map((metric) => [metric.slug, metric]),
      ).values(),
    ];
  }

  /** The sort attributes' columns, and the join over `links` that gives them. */
  private toPlaces(
    query: EventsQuery,
    links: string,
  ): Pick<EventsStatementContext, "placed" | "places"> {
    const { places, selected } = this.sortingService.compilePlaces(
      query.sort,
      query.index,
    );
    const placed = `select l.calendar_event_id as id, ${selected.join(", ")} from ${links} l group by 1`;

    return {
      placed: (alias) =>
        selected.length === 0
          ? ""
          : ` left join (${placed}) as p on p.id = ${alias}.id`,
      places,
    };
  }

  // 🌎 Public Methods

  /**
   * One statement: a row a group of the page, one row for the whole set when
   * only metrics are read, or a row an event of the page.
   */
  public async compile(query: EventsQuery): Promise<EventsStatement> {
    const ungrouped = query.grouping.length === 0;

    if (ungrouped && query.metrics.length === 0) {
      return this.eventPageService.compile(query);
    }

    const match = await this.match(query);
    const { binder } = match;
    const links = match.narrowed ? FILTERED_LINKS : EVERY_LINK;
    // The whole set is one row, which no sort orders.
    const read = ungrouped ? { ...query, sort: [] } : query;
    const context = { binder, links, ...this.toPlaces(read, links) };
    const filtering = `with filtering as materialized (${match.sql})`;
    const rest = this.compileGroups(read, context);

    return {
      parameters: [...binder.parameters],
      sort: rest.sort,
      sql: `${filtering}${rest.sql}`,
    };
  }

  /**
   * Each attribute's events meeting the filter: `filtering`, and a count an attribute as
   * `measures`.
   */
  public async compileAttributeCounts(
    dates: DateRange | null,
    filter: null | QuerySqlNode,
    index: AttributeIndex,
  ): Promise<EventsStatement> {
    const match = await this.match({ dates, filter, index });
    // Unfiltered, every link counts, so the events need not be read.
    const [filtering, links] = match.narrowed
      ? [`filtering as materialized (${match.sql}), `, FILTERED_LINKS]
      : ["", EVERY_LINK];

    return {
      parameters: [...match.binder.parameters],
      // One row an attribute.
      sort: ["attribute_id"],
      sql: `with ${filtering}measures as (${toFacetCountsSql(links)}) select attribute_id, count from measures`,
    };
  }

  /**
   * The events meeting the filter, as a relation over `calendar_events e`, with
   * the values its placeholders name. Later clauses bind theirs after.
   */
  public async match({
    dates,
    filter,
    index,
  }: Readonly<
    Pick<EventsQuery, "dates" | "filter" | "index">
  >): Promise<EventsMatch> {
    const { binder, condition } = await this.filteringService.compile(filter, {
      dates,
      index,
    });
    // Plain, ahead of the filter, so DuckLake skips the files outside the days.
    const conditions = [
      ...(dates === null ? [] : [toOverlapSql("e", dates)]),
      ...(condition === null ? [] : [condition]),
    ];
    const where =
      conditions.length === 0 ? "" : ` where ${conditions.join(" and ")}`;

    return {
      binder,
      narrowed: conditions.length > 0,
      sql: `${FILTERING_SELECT}${where}`,
    };
  }
}
