import { Injectable } from "@nestjs/common";

import { FilteringService } from "../../../filtering/filtering.service";
import { EventFilterSqlService } from "../../../filtering/modules/event-filter-sql/event-filter-sql.service";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { MeasureSqlService } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { GroupingSqlService } from "../grouping/modules/grouping-sql/grouping-sql.service";
import { SortingService } from "../sorting/sorting.service";

import {
  EVERY_LINK,
  FILTERED_LINKS,
  FILTERING_SELECT,
  SPAN_AGGREGATES,
  toFacetCountsSql,
  toOverlapSql,
} from "./events-query.constants";
import { EventsSpanService } from "./modules/events-span/events-span.service";
import { GroupOrderService } from "./modules/group-order/group-order.service";

import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type {
  CatalogMeasure,
  CatalogMetric,
} from "../../../metrics/modules/measures/measures.types";
import type { MeasureSqlRelation } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.types";
import type { TagIndex } from "../../../tags/tags.types";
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
import type { AnalyticalSort } from "@codebase/persistence";

/**
 * Compiles a calendar events read to one statement over the analytical tables,
 * a CTE an input: filtering, grouping, measures, metrics, sorting, pagination.
 */
@Injectable()
export class EventsQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterSqlService: EventFilterSqlService,
    private readonly eventsSpanService: EventsSpanService,
    private readonly filteringService: FilteringService,
    private readonly groupingSqlService: GroupingSqlService,
    private readonly groupOrderService: GroupOrderService,
    private readonly measuresService: MeasuresService,
    private readonly measureSqlService: MeasureSqlService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What `grouping` selects of each event: its keys and what is measured. */
  private compileColumns(
    { grouping, index }: EventsQuery,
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
      ...grouping.map(
        (_, at) => `coalesce(g${String(at)}.group_key, '') as k${String(at)}`,
      ),
      this.eventsSpanService.compileInstants(),
      ...columns,
      ...progressive,
      ...[...places.values()].map((column) => `p.${column}`),
    ];
  }

  /** The page of events: `sorting` and `pagination` over `filtering`. */
  private compileEvents(
    query: EventsQuery,
    context: EventsStatementContext,
  ): EventsClauses {
    const keys = this.sortingService.compileOrder(query.sort, context.places);
    const columns = keys.map(
      ({ expression }, at) => `, ${expression} as o${String(at)}`,
    );
    const sorting = `select m.id, m.name, m.start${columns.join("")} from filtering m${context.placed("m")}`;
    const sort: AnalyticalSort = [
      ...keys.map(({ direction }, at) => `o${String(at)} ${direction}`),
      "start",
      "name",
      "id",
    ];

    return {
      sort,
      sql: `, sorting as (${sorting}), ${this.compilePagination(query.page, sort, "id, total")}`,
    };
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
    const relations = this.groupingSqlService.compile(grouping, {
      index,
      parameters: context.parameters,
      source: { days: spanned.days, events: "filtering", links: context.links },
    });
    const columns = this.compileColumns(query, context, {
      columns: spanned.columns,
      measures,
    });
    const joins = relations.map(
      (relation, at) =>
        ` left join (${relation}) as g${String(at)} on g${String(at)}.event_id = e.id`,
    );

    return {
      length: spanned.length,
      sql: `select ${columns.join(", ")} from filtering e${joins.join("")}${spanned.join}${context.placed("e")}`,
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
      columns: query.columns,
      index: query.index,
      isSpanned: query.grouping.some((level) =>
        this.groupingSqlService.isSpanned(level),
      ),
      keys: query.grouping.map((_, at) => `k${String(at)}`),
      links: context.links,
      measures,
      places: context.places,
      sorts: new Set(query.sort.map(({ kind }) => kind)),
      spanLength: context.spanLength,
      tags: query.tags,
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
   * `pagination`: the asked page of `sorting` in its order, one past the last
   * reading as the last, with the count of its rows.
   */
  private compilePagination(
    { page, size }: Page,
    sort: AnalyticalSort,
    selected = "*",
  ): string {
    const order = sort.join(", ");
    const skipped = Math.min((page - 1) * size, Number.MAX_SAFE_INTEGER);
    const offset =
      page === 1
        ? ""
        : ` offset cast(least(${String(skipped)}, floor(greatest((select count(*) from sorting) - 1, 0) / ${String(size)}) * ${String(size)}) as bigint)`;

    return `pagination as (select *, (select count(*) from sorting) as total from sorting order by ${order} limit ${String(size)}${offset}) select ${selected} from pagination`;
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
   * The measured span and During periods, when a level or measure reads them:
   * the columns and join `grouping` takes, and the span's length.
   */
  private compileSpanned(
    query: EventsQuery,
    measures: readonly CatalogMeasure[],
    context: GroupsContext,
  ): SpannedClauses {
    const { grouping, spanDates } = query;
    const during = grouping.flatMap((level, at) =>
      this.groupingSqlService.isSpanned(level) ? [`g${String(at)}`] : [],
    );

    if (
      during.length === 0 &&
      !measures.some(({ aggregate }) => SPAN_AGGREGATES.has(aggregate))
    ) {
      return { columns: [], days: "", join: "", length: "0" };
    }

    const days = this.eventsSpanService.compileDays(
      spanDates,
      "filtering",
      context.parameters,
    );
    const span = this.eventsSpanService.compileSpan(days, context.zone);
    const columns = this.eventsSpanService.compilePeriod(during, {
      clipped: spanDates !== null,
      zone: context.zone,
    });

    return {
      columns: [columns],
      days,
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

  /**
   * Each tag a sort reads, its column of an event's least place under it, and
   * the join that gives them.
   */
  private toPlaces(
    query: EventsQuery,
    links: string,
  ): Pick<EventsStatementContext, "placed" | "places"> {
    const places = new Map<string, string>();
    const selected: string[] = [];

    for (const level of query.sort) {
      if (level.kind !== "tag" || places.has(level.tag)) {
        continue;
      }

      const pairs = this.sortingService.listPlaces(level.tag, query.index);

      if (pairs.length > 0) {
        const column = `place${String(places.size)}`;
        const whens = pairs.map(
          ([id, place]) =>
            `when l.attribute_id = cast('${id}' as uuid) then cast(${String(place)} as bigint)`,
        );

        places.set(level.tag, column);
        selected.push(`min(case ${whens.join(" ")} end) as ${column}`);
      }
    }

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
  public compile(query: EventsQuery): EventsStatement {
    const parameters: unknown[] = [];
    const match = this.match(query, parameters);
    const links = match.narrowed ? FILTERED_LINKS : EVERY_LINK;
    const ungrouped = query.grouping.length === 0;
    const events = ungrouped && query.metrics.length === 0;
    // The whole set is one row, which no sort orders.
    const read = ungrouped && !events ? { ...query, sort: [] } : query;
    const context = { links, parameters, ...this.toPlaces(read, links) };
    const filtering = `with filtering as materialized (${match.sql})`;
    const rest = events
      ? this.compileEvents(read, context)
      : this.compileGroups(read, context);

    return { parameters, sort: rest.sort, sql: `${filtering}${rest.sql}` };
  }

  /**
   * Each tag's events meeting the filter: `filtering`, and a count a tag as
   * `measures`.
   */
  public compileFacets(
    dates: DateRange | null,
    filter: EventFilterGroup | null,
    index: TagIndex,
  ): EventsStatement {
    const parameters: unknown[] = [];
    const match = this.match({ dates, filter, index }, parameters);
    // Unfiltered, every link counts, so the events need not be read.
    const [filtering, links] = match.narrowed
      ? [`filtering as materialized (${match.sql}), `, FILTERED_LINKS]
      : ["", EVERY_LINK];

    return {
      parameters,
      // One row a tag.
      sort: ["attribute_id"],
      sql: `with ${filtering}measures as (${toFacetCountsSql(links)}) select attribute_id, count from measures`,
    };
  }

  /**
   * The events meeting the filter, as a relation over `calendar_events e`,
   * pushing its values onto `parameters`.
   */
  public match(
    query: Readonly<Pick<EventsQuery, "dates" | "filter" | "index">>,
    parameters: unknown[],
  ): EventsMatch {
    const { dates, filter, index } = query;
    const window = dates === null ? undefined : toOverlapSql("b", dates);
    const condition = this.eventFilterSqlService.compile(
      filter,
      { index, ...(window !== undefined && { window }) },
      parameters,
    );
    // A date rule is in the condition; days read from time keys only narrow the scan.
    const narrowing =
      dates === null || this.filteringService.readDateRange(filter) !== null
        ? []
        : [toOverlapSql("e", dates)];
    const conditions = [
      ...narrowing,
      ...(condition === null ? [] : [condition]),
    ];
    const where =
      conditions.length === 0 ? "" : ` where ${conditions.join(" and ")}`;

    return {
      narrowed: conditions.length > 0,
      sql: `${FILTERING_SELECT}${where}`,
    };
  }
}
