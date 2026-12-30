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
import type { MeasureSqlRelation } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.types";
import type { Page } from "../pagination/pagination.types";
import type { OrderKey } from "../sorting/sorting.types";
import type {
  EventsClauses,
  EventsQuery,
  EventsStatement,
  GroupsContext,
  SpannedClauses,
} from "./events-query.types";
import type { AnalyticalSort } from "@codebase/persistence";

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
    private readonly querySqlGroupingService: QuerySqlGroupingService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** `filtering`: the events meeting the filter, each with the columns. */
  private async compileFiltering(
    { filter, index }: Pick<EventsQuery, "filter" | "index">,
    binder: EventsBinder,
    columns: readonly string[] = [],
  ): Promise<string> {
    const condition = await this.filteringService.compile(
      filter,
      index,
      binder,
    );

    return `filtering as materialized (select ${[EVENT_COLUMNS_SQL, ...columns].join(", ")} from events e${binder.joins("e.id")} where ${condition})`;
  }

  /**
   * `grouping`: the filtered events, each beside every combination of its
   * levels' keys, with what the measures read of it.
   */
  private compileGrouping(
    query: EventsQuery,
    context: GroupsContext,
  ): { length: string; sql: string } {
    const { grouping, index } = query;
    const spanned = this.compileSpanned(query, context);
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

    return {
      length: spanned.length,
      sql: `select ${columns.join(", ")} from ${map.items.from}${joins}${spanned.join}`,
    };
  }

  /**
   * Every group, or the one of the whole set, through `grouping`, `measures`
   * and `metrics`, then a page of them through `sorting` and `pagination`.
   */
  private compileGroups(
    query: EventsQuery,
    context: GroupsContext,
  ): EventsClauses {
    const { metrics } = context;
    const grouped = this.compileGrouping(query, context);
    const keys = query.grouping.map((_, at) => `k${String(at)}`);
    const measured = this.compileMeasures(query, {
      ...context,
      spanLength: grouped.length,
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
        sql: `${clauses.join(", ")} select * from ${relation}`,
      };
    }

    const sorted = this.compileSorting(query, {
      places: context.places,
      relation,
    });

    return { sort: sorted.sort, sql: `${clauses.join(", ")}, ${sorted.sql}` };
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

  /** `measures`: each group of `grouping`, measured. */
  private compileMeasures(
    query: EventsQuery,
    context: GroupsContext & Readonly<{ spanLength: string }>,
  ): MeasureSqlRelation {
    return this.measureSqlService.compile({
      attributes: query.attributes,
      binder: context.binder,
      columns: query.columns,
      index: query.index,
      keys: query.grouping.map((_, at) => `k${String(at)}`),
      measures: context.measures,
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
    context: GroupsContext,
  ): SpannedClauses {
    if (
      !context.measures.some(({ aggregate }) => SPAN_AGGREGATES.has(aggregate))
    ) {
      return { columns: [], join: "", length: "0" };
    }

    const days = this.eventsSpanService.compileDays(
      query.spanDates,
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
    const { sort, sql } = this.compileGroups(read, {
      binder,
      measures,
      metrics,
      places,
      // DuckDB loses every column's type over a bound zone, so it is written in.
      zone: `'${query.zone.replaceAll("'", "''")}'`,
    });

    return {
      parameters: [...binder.parameters],
      sort,
      sql: `with ${[...binder.expressions, filtering, sql].join(", ")}`,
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
