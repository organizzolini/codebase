import { Injectable } from "@nestjs/common";

import { EventFilterSqlService } from "../../../filtering/modules/event-filter-sql/event-filter-sql.service";
import { MeasureSqlService } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { DURING_FIELD_PREFIX } from "../grouping/grouping.constants";
import { GroupingSqlService } from "../grouping/modules/grouping-sql/grouping-sql.service";
import { SortingService } from "../sorting/sorting.service";

import {
  DEFAULT_TIMEZONE,
  FACET_COUNTS_SQL,
  LINKS_SELECT,
  MATCHED_LINKS_SQL,
  MATCHED_SELECT,
  NUMBER_COLUMNS,
  TEXT_COLUMNS,
  toPrimaryTimezoneSql,
} from "./events-query.constants";
import { EventsSpanService } from "./modules/events-span/events-span.service";
import { GroupOrderService } from "./modules/group-order/group-order.service";

import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type { MeasureSqlRelations } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.types";
import type { TagIndex } from "../../../tags/tags.types";
import type { Page } from "../pagination/pagination.types";
import type {
  EventsMatch,
  EventsQuery,
  EventsRowSelect,
  EventsStatement,
} from "./events-query.types";

/**
 * Compiles a calendar events read to one statement over the analytical tables,
 * clause by clause in the API's order: filter, group, select, sort, page.
 */
@Injectable()
export class EventsQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterSqlService: EventFilterSqlService,
    private readonly eventsSpanService: EventsSpanService,
    private readonly groupingSqlService: GroupingSqlService,
    private readonly groupOrderService: GroupOrderService,
    private readonly measureSqlService: MeasureSqlService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The filter and, where a clause reads them, the tag links of its events,
   * once each.
   */
  private assemble(match: EventsMatch, clauses: readonly string[]): string[] {
    const matched = `matched as materialized (${match.sql})`;

    if (!clauses.some((cte) => /(?:from|join) links\b/u.test(cte))) {
      return [matched, ...clauses];
    }

    const where = match.narrowed ? ` where ${MATCHED_LINKS_SQL}` : "";

    return [
      matched,
      `links as materialized (${LINKS_SELECT}${where})`,
      ...clauses,
    ];
  }

  /** The relation of each event's days, none when none are counted. */
  private compileDays(query: EventsQuery, parameters: unknown[]): string[] {
    if (query.group?.days !== true) {
      return [];
    }

    const [relation = ""] = this.groupingSqlService.compile(
      [{ field: `${DURING_FIELD_PREFIX}day`, tags: [] }],
      { dates: query.spanDates, index: query.index },
      parameters,
    );

    return [
      `days as (with calendar_events as (select * from matched) ${relation})`,
    ];
  }

  /** The clauses over the matched events: zone, groups, spans and days. */
  private compileEvents(
    query: EventsQuery,
    ordering: Readonly<{
      order: string;
      places: ReadonlyMap<string, string>;
    }>,
    parameters: unknown[],
  ): string[] {
    const keyed = this.compileKeyed(query, ordering.places, parameters);
    const scope = this.eventsSpanService.compileScope(
      query.spanDates,
      this.toZone(query, ordering.order),
      parameters,
    );
    const spanned = this.eventsSpanService.compileSpanned({
      clipped: query.spanDates !== null,
      isSpanned: query.group?.isSpanned === true,
      isThrough: query.spans.length > 0,
    });
    const days = this.compileDays(query, parameters);

    return [...scope, ...keyed, ...spanned, ...days];
  }

  /** The matched events, each with its group's key; the whole set is one more. */
  private compileKeyed(
    query: EventsQuery,
    places: ReadonlyMap<string, string>,
    parameters: unknown[],
  ): string[] {
    const columns = [...places.values()].map((column) => `, p.${column}`);
    const placed = places.size > 0 ? " left join placed p on p.id = e.id" : "";
    // Only a span count reads each event's own zone.
    const zoned = query.spans.length > 0 ? ", e.timezone" : "";
    const event = `e.id, e.name, e.start, e."end", e.start_local_day, e.end_local_day${zoned}`;
    const whole = `select cast('' as text) as k, cast('' as text) as key, ${event}${[...places.values()].map((column) => `, cast(null as bigint) as ${column}`).join("")} from matched e`;

    if (query.group === null) {
      return [`keyed as (${whole})`];
    }

    const [relation = ""] = this.groupingSqlService.compile(
      [query.group.level],
      { dates: query.spanDates, index: query.index },
      parameters,
    );
    // The relation reads the events and links: here the matched ones.
    const links = relation.includes("calendar_event_tags")
      ? ", calendar_event_tags as (select * from links)"
      : "";

    return [
      `grouped as (with calendar_events as (select * from matched)${links} ${relation})`,
      `keyed as (select '=' || coalesce(g.group_key, '') as k, coalesce(g.group_key, '') as key, ${event}${columns.join("")} from matched e left join grouped g on g.event_id = e.id${placed} union all ${whole})`,
    ];
  }

  /**
   * The events in the order of the sort, then earliest first, and that order
   * over an alias `o`.
   */
  private compileOrder(
    query: EventsQuery,
    places: ReadonlyMap<string, string>,
  ): { cte: string; order: string } {
    // A grouped read orders no events, only the one giving its zone.
    const keys = this.sortingService.compileOrder(
      query.group === null ? query.sort : [],
      places,
    );
    const placed = places.size > 0 && query.group === null;
    const selected = [
      "m.id",
      "m.timezone",
      "m.start",
      "m.name",
      ...keys.map(({ expression }, at) => `${expression} as o${String(at)}`),
    ];
    const order = [
      ...keys.map(({ direction }, at) => `o.o${String(at)} ${direction}`),
      "o.start",
      "o.name",
      "o.id",
    ].join(", ");

    return {
      cte: `ordered as (select ${selected.join(", ")} from matched m${placed ? " left join placed p on p.id = m.id" : ""})`,
      order,
    };
  }

  /**
   * The ids of the asked page of `relation`, in its order, a place past the
   * last page reading as the last. `isLimited` numbers only the rows up to it.
   */
  private compilePage(
    { limit, page }: Page,
    source: Readonly<{
      isLimited: boolean;
      order: string;
      relation: string;
      total: string;
    }>,
  ): string[] {
    const { isLimited, order, relation, total } = source;
    const top = Math.min(page * limit, Number.MAX_SAFE_INTEGER);
    const offset = `least(${String((page - 1) * limit)}, floor(greatest(d.total - 1, 0) / ${String(limit)}) * ${String(limit)})`;
    const limited = isLimited
      ? [
          `top as (select * from ${relation} o order by ${order} limit ${String(top)})`,
        ]
      : [];

    return [
      ...limited,
      `numbered as (select o.id, row_number() over (order by ${order}) as p from ${isLimited ? "top" : relation} o)`,
      `page as (select n.id, n.p from numbered n cross join ${total} d where n.p > ${offset} and n.p <= ${offset} + ${String(limit)})`,
    ];
  }

  /**
   * The page of the read's groups, ranked and counted, or of its events in
   * `order`.
   */
  private compilePaged(
    query: EventsQuery,
    order: string,
    columns: ReadonlyMap<string, string>,
  ): string[] {
    const { catalog, group, groupSort, index, page } = query;

    if (group === null) {
      // Sorting only the first pages of the events is cheaper than all of them.
      return this.compilePage(page, {
        isLimited: true,
        order,
        relation: "ordered",
        total: "span_days",
      });
    }

    const ranked = this.groupOrderService.compile({
      catalog,
      columns,
      group,
      index,
      levels: groupSort,
    });

    return [
      `ranked as materialized (${ranked.relation})`,
      "totals as (select count(*) as total from ranked)",
      // The groups are few, and a top-n of them costs 10 MB of the query's cap.
      ...this.compilePage(page, {
        isLimited: false,
        order: ranked.order,
        relation: "ranked",
        total: "totals",
      }),
    ];
  }

  /** Each tag a sort reads, its column in `placed`, which gives it per event. */
  private compilePlaces(query: EventsQuery): {
    clauses: string[];
    places: ReadonlyMap<string, string>;
  } {
    const places = new Map<string, string>();
    const selected: string[] = [];

    for (const { key, tag = "" } of query.sort) {
      const pairs =
        key === "tag"
          ? this.sortingService.listPlaces(tag, query.index, query.ranks)
          : [];

      if (pairs.length > 0 && !places.has(tag)) {
        const column = `p${String(places.size)}`;
        const whens = pairs.map(
          ([id, place]) =>
            `when l.tag_id = cast('${id}' as uuid) then cast(${String(place)} as bigint)`,
        );

        places.set(tag, column);
        selected.push(`min(case ${whens.join(" ")} end) as ${column}`);
      }
    }

    const clauses =
      selected.length > 0
        ? [
            `placed as (select l.calendar_event_id as id, ${selected.join(", ")} from links l group by 1)`,
          ]
        : [];

    return { clauses, places };
  }

  /** The kinds of rows the statement returns, each in the same columns. */
  private compileRows(
    query: EventsQuery,
    relations: MeasureSqlRelations,
  ): string {
    const grouped = query.group !== null;
    const measured = Object.fromEntries(
      relations.values.map((value) => [value, `m.${value}`]),
    );
    const rows: EventsRowSelect[] = [
      {
        // Only the page's groups, each in its place, and the whole set.
        from: grouped
          ? "from measured m left join page p on p.id = m.k where m.k = '' or p.id is not null"
          : "from measured m",
        values: {
          ...measured,
          k: "m.k",
          part: "cast('group' as text)",
          ...(grouped && { n: "cast(p.p as double precision)" }),
        },
      },
    ];

    if (query.group === null) {
      rows.push({
        from: "from page p",
        values: {
          id: "cast(p.id as text)",
          n: "cast(p.p as double precision)",
          part: "cast('event' as text)",
        },
      });
    } else if (query.group.days) {
      rows.push({
        from: "from keyed m join page p on p.id = m.k join days d on d.event_id = m.id group by m.k, d.group_key",
        values: {
          day: "d.group_key",
          k: "m.k",
          n: "cast(count(*) as double precision)",
          part: "cast('day' as text)",
        },
      });
    }

    // Last: a header first in the union corrupts pg_duckdb's heap.
    rows.push({
      from: `from scope s cross join span_days d${grouped ? " cross join totals g" : ""}`,
      values: {
        part: "cast('header' as text)",
        span_end: "s.span_end",
        span_start: "s.span_start",
        total: "cast(d.total as double precision)",
        zone: "s.zone",
        ...(grouped && { n: "cast(g.total as double precision)" }),
      },
    });

    return rows
      .map((row) => this.toRow(row, relations.values))
      .join(" union all ");
  }

  /** One kind of row, null in the columns it has no value for. */
  private toRow(
    { from, values }: EventsRowSelect,
    measured: readonly string[],
  ): string {
    const typed = [
      ...TEXT_COLUMNS.map((name) => [name, "text"] as const),
      ...[...NUMBER_COLUMNS, ...measured].map(
        (name) => [name, "double precision"] as const,
      ),
    ];
    const selected = typed.map(
      ([name, type]) => `${values[name] ?? `cast(null as ${type})`} as ${name}`,
    );

    return `select ${selected.join(", ")} ${from}`;
  }

  /** The zone the read is in, as an expression of one value. */
  private toZone(query: EventsQuery, order: string): string {
    // Guarded, so the dataset is scanned only when no event gives the zone.
    const [first, guard] =
      query.zone === "first"
        ? [
            `(select o.timezone from ordered o order by ${order} limit 1), `,
            " where not exists (select 1 from matched)",
          ]
        : ["", ""];
    const primary = toPrimaryTimezoneSql(guard);

    return `coalesce(${first}(${primary}), '${DEFAULT_TIMEZONE}')`;
  }

  // 🌎 Public Methods

  /** One statement: a `header` row, `group` rows with the whole set's, and `day` or `event` rows. */
  public compile(query: EventsQuery): EventsStatement {
    const parameters: unknown[] = [];
    const match = this.match(query, parameters);
    const { clauses: placed, places } = this.compilePlaces(query);
    const { cte: ordered, order } = this.compileOrder(query, places);
    const events = this.compileEvents(query, { order, places }, parameters);
    const measured = this.measureSqlService.compile({
      columns: query.columns,
      index: query.index,
      measures: query.measures,
      places: query.group === null ? new Map() : places,
      spans: query.spans,
      tags: query.tags,
    });
    const clauses = this.assemble(match, [
      ...placed,
      ordered,
      ...events,
      ...measured.clauses,
      ...this.compilePaged(query, order, measured.columns),
    ]);

    return {
      columns: measured.columns,
      parameters,
      sql: `with ${clauses.join(", ")} ${this.compileRows(query, measured)}`,
    };
  }

  /**
   * The read grouped by every tag, counting each tag's events: the same filter
   * and links, with nothing else selected.
   */
  public compileFacets(
    dates: DateRange | null,
    filter: EventFilterGroup | null,
    index: TagIndex,
  ): Omit<EventsStatement, "columns"> {
    const parameters: unknown[] = [];
    const match = this.match({ dates, filter, index }, parameters);
    // Unfiltered, every link counts, so the events need not be read.
    const clauses = match.narrowed
      ? this.assemble(match, [`facets as (${FACET_COUNTS_SQL})`])
      : [`links as (${LINKS_SELECT})`, `facets as (${FACET_COUNTS_SQL})`];

    return {
      parameters,
      sql: `with ${clauses.join(", ")} select tag_id, count from facets`,
    };
  }

  /**
   * The events touching the local days and meeting the filter, as a relation
   * over `calendar_events e`, pushing its values onto `parameters`.
   */
  public match(
    query: Readonly<Pick<EventsQuery, "dates" | "filter" | "index">>,
    parameters: unknown[],
  ): EventsMatch {
    const { dates, filter, index } = query;
    const conditions: string[] = [];
    let window: string | undefined;

    if (dates !== null) {
      const first = `$${String(parameters.push(dates[0]))}::date`;
      const last = `$${String(parameters.push(dates[1]))}::date`;
      const overlaps = (alias: string): string =>
        `${alias}.end_local_day >= ${first} and ${alias}.start_local_day <= ${last}`;
      conditions.push(overlaps("e"));
      window = overlaps("b");
    }

    const condition = this.eventFilterSqlService.compile(
      filter,
      { index, ...(window !== undefined && { window }) },
      parameters,
    );

    if (condition !== null) {
      conditions.push(condition);
    }

    const where =
      conditions.length === 0 ? "" : ` where ${conditions.join(" and ")}`;

    return {
      narrowed: conditions.length > 0,
      sql: `${MATCHED_SELECT}${where}`,
    };
  }
}
