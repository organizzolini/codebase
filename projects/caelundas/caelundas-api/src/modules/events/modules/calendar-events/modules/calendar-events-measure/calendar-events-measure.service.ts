import { Injectable } from "@nestjs/common";

import {
  EMPTY_VALUES,
  PERIOD_AGGREGATES,
} from "../../../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { MeasureSqlService } from "../../../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { EventsService } from "../../../../events.service";
import {
  ALL_TAGS_FIELD,
  DURING_FIELD_PREFIX,
  TAG_PATH_SEPARATOR,
  TAG_PREFIX,
} from "../../../grouping/grouping.constants";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { SORT_SIGNS } from "../../../sorting/sorting.constants";
import { SortingService } from "../../../sorting/sorting.service";
import {
  COLUMN_METRIC_PREFIX,
  DAY_METRIC_PREFIX,
  TAG_METRIC_PREFIX,
} from "../../calendar-events.constants";

import { ZonedDaysService } from "./modules/zoned-days/zoned-days.service";

import type { DateRange } from "../../../../../filtering/filtering.types";
import type { MetricValueEntity } from "../../../../../metrics/metrics.entities";
import type {
  CatalogMeasure,
  CatalogMetric,
  MeasuredSpan,
} from "../../../../../metrics/modules/measures/measures.types";
import type { MeasureSqlStatements } from "../../../../../metrics/modules/measures/modules/measure-sql/measure-sql.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventGroupLevel,
  GroupMeasures,
  GroupNode,
} from "../../../grouping/grouping.types";
import type { TagRanks } from "../../../sorting/sorting.types";
import type {
  CalendarSortLevel,
  MeasureContext,
  MeasureRow,
  ParsedCalendarSort,
  ResolvedSpan,
} from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Measures catalog metrics and distinct column and tag counts over the matched
 * events and their first-level groups in SQL, and orders the groups.
 */
@Injectable()
export class CalendarEventsMeasureService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly measureSqlService: MeasureSqlService,
    private readonly measuresService: MeasuresService,
    private readonly periodsService: GroupingPeriodsService,
    private readonly sortingService: SortingService,
    private readonly zonedDaysService: ZonedDaysService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Appends to each group its events per day, in day order, from one hash
   * aggregate of the groups joined to their days.
   */
  private async appendDays(
    measured: ReadonlyMap<string, GroupMeasures>,
    context: MeasureContext,
  ): Promise<void> {
    if (context.days === null) {
      return;
    }

    const { parameters, sql } = context.days;
    const rows = await this.eventsService.query<{
      day: string;
      k: string;
      value: string;
    }>(
      `with ${this.toSource(context).source}, days as (with calendar_events as (select * from matched) ${sql}) select s.k as k, days.group_key as day, count(*) as value from keyed s join days on days.event_id = s.id group by 1, 2`,
      parameters,
    );
    const prefix = `${DURING_FIELD_PREFIX}day_`;

    for (const { day, k: index, value } of rows.toSorted((left, right) =>
      left.day.localeCompare(right.day),
    )) {
      measured.get(index)?.values.push({
        metric: `${DAY_METRIC_PREFIX}${day.slice(prefix.length).replaceAll("_", "-")}`,
        previous: null,
        value: Number(value),
      });
    }
  }

  /**
   * Compares two groups across mixed catalog-metric and standard sort levels.
   */
  private compareGroupNodes(
    pair: readonly [GroupNode, GroupNode],
    levels: readonly CalendarSortLevel[],
    ranks: TagRanks,
  ): number {
    const [left, right] = pair;

    for (const level of levels) {
      const result =
        level.kind === "catalog-metric"
          ? this.compareMetricValues(
              left.sortValues.get(level.metric.slug) ?? null,
              right.sortValues.get(level.metric.slug) ?? null,
              SORT_SIGNS[level.direction],
            )
          : this.sortingService.compareGroup(level.level, pair, ranks);

      if (result !== 0) {
        return result;
      }
    }

    return 0;
  }

  /**
   * Compares two nullable metric values, placing null last regardless of direction.
   */
  private compareMetricValues(
    left: null | number,
    right: null | number,
    sign: number,
  ): number {
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null);
    }

    return sign * (left - right);
  }

  /** The numbers of the distinct paths beneath each path of a counted tag. */
  private listSuffixes(
    tag: string,
    index: TagIndex,
  ): (readonly [string, number])[] {
    const id = index.idByKey.get(tag.replace(TAG_PREFIX, ""));
    const prefixes = (id === undefined ? [] : (index.paths.get(id) ?? [])).map(
      ({ path }) => `${path}${TAG_PATH_SEPARATOR}`,
    );
    const numbers = new Map<string, number>();
    const pairs: (readonly [string, number])[] = [];

    for (const [tagId, paths] of index.paths) {
      for (const { path } of paths) {
        for (const prefix of prefixes) {
          if (path.startsWith(prefix)) {
            const suffix = path.slice(prefix.length);
            const number = numbers.get(suffix) ?? numbers.size;

            numbers.set(suffix, number);
            pairs.push([tagId, number]);
          }
        }
      }
    }

    return pairs;
  }

  /** The day text of a During key of one period, from a character on. */
  private toDayText(name: string, from: number, rest = ""): string {
    return `when starts_with(d.k, '${DURING_FIELD_PREFIX}${name}_') then substr(d.k, ${String(from)})${rest}`;
  }

  /** An instant in epoch milliseconds, as SQL. */
  private toEpoch(instant: string): string {
    return `cast(round(cast(extract(epoch from ${instant}) as double precision) * 1000) as double precision)`;
  }

  /** A number as an SQL literal of double precision. */
  private toLiteral(value: number): string {
    return `cast(${String(value)} as double precision)`;
  }

  /** One group's numbers from its row of the statement. */
  private toMeasures(
    row: MeasureRow | undefined,
    statement: MeasureSqlStatements,
    context: MeasureContext,
  ): GroupMeasures {
    const { catalog, spanInfo } = context;
    const key = typeof row?.["k"] === "string" ? row["k"] : "";
    const isPeriod =
      context.isSpanned &&
      key.startsWith(DURING_FIELD_PREFIX) &&
      row !== undefined;
    const read = (name: string): null | number => {
      const column = statement.columns.get(name);
      const value = column === undefined ? null : (row?.[column] ?? null);

      return value === null ? null : Number(value);
    };
    const readMeasure = (measure: CatalogMeasure): null | number => {
      const variant = isPeriod ? PERIOD_AGGREGATES[measure.slug] : undefined;
      const kind = variant ?? measure.aggregate;

      if (kind === "period" && row === undefined) {
        return (spanInfo.span.end - spanInfo.span.start) / 60_000;
      }

      const value = read(
        variant === undefined ? measure.slug : `period:${measure.slug}`,
      );

      return value ?? EMPTY_VALUES[kind];
    };
    const evaluate = (
      metric: CatalogMetric,
    ): GraphQLData<MetricValueEntity> => ({
      metric: metric.slug,
      previous: null,
      value: this.measuresService.evaluate(
        metric.expression,
        catalog,
        readMeasure,
      ),
    });
    const counts = [
      ...context.columns.map((column) => `${COLUMN_METRIC_PREFIX}${column}`),
      ...context.tags.map((tag) => `${TAG_METRIC_PREFIX}${tag}`),
    ].map((metric) => ({
      metric,
      previous: null,
      value: read(metric) ?? 0,
    }));

    return {
      count: Number(row?.["events"] ?? 0),
      duration: Number(row?.["minutes"] ?? 0),
      end: Number(row?.["first_end"] ?? 0),
      places: new Map(
        [...context.places.keys()].flatMap((tag) => {
          const place = read(`place:${tag}`);

          return place === null ? [] : [[tag, place] as const];
        }),
      ),
      sortValues: new Map(
        context.sortMetrics.map((metric) => [
          metric.slug,
          evaluate(metric).value,
        ]),
      ),
      start: Number(row?.["first_start"] ?? 0),
      values: [...context.metrics.map((metric) => evaluate(metric)), ...counts],
    };
  }

  /**
   * The CTEs of the matched events, each with its group key and the span its
   * group is measured over.
   */
  private toSource(context: MeasureContext): {
    parameters: unknown[];
    source: string;
  } {
    const { matched, relation } = context;
    const { firstDay, se, ss } = this.toSpanColumns(context);
    const [keyed, join] =
      relation === null
        ? ["cast('' as text)", ""]
        : [
            "coalesce(g.group_key, '')",
            " left join grouped g on g.event_id = e.id",
          ];
    // The relation reads `calendar_events`: here the matched ones, scanned once.
    const grouped =
      relation === null
        ? ""
        : `grouped as (with calendar_events as (select * from matched) ${relation}), `;
    const clauses = [
      `matched as (${matched.sql})`,
      `${grouped}keyed as (select e.id, e.name, e.start, e."end", e.start_local_day, ${keyed} as k from matched e${join})`,
      `dated as (select keyed.*${firstDay} from keyed)`,
      `sourced as (select d.*, ${this.toEpoch("d.start")} as f, ${this.toEpoch('d."end"')} as t, cast(floor(extract(epoch from (d."end" - d.start)) / 60) as bigint) as minutes, d.start < d."end" as lasting, ${ss} as ss, ${se} as se from dated d)`,
    ];

    return { parameters: [...matched.parameters], source: clauses.join(", ") };
  }

  /**
   * The span each event is measured over: the period of its During key, else
   * the whole span, with the column that names the period's first day.
   */
  private toSpanColumns(context: MeasureContext): {
    firstDay: string;
    se: string;
    ss: string;
  } {
    const { spanInfo, timezone } = context;
    const start = this.toLiteral(spanInfo.span.start);
    const end = this.toLiteral(spanInfo.span.end);

    if (!context.isSpanned) {
      return { firstDay: "", se: end, ss: start };
    }

    const text = `case ${this.toDayText("day", 12)} ${this.toDayText("week", 13)} ${this.toDayText("month", 14, " || '_01'")} ${this.toDayText("year", 13, " || '_01_01'")} end`;
    const step = ["day", "week", "month", "year"]
      .map(
        (name) =>
          `when starts_with(d.k, '${DURING_FIELD_PREFIX}${name}_') then d.first_day + interval '${name === "week" ? "7 days" : `1 ${name}`}'`,
      )
      .join(" ");
    const zone = timezone.replaceAll("'", "''");
    const rawStart = this.toEpoch(
      `timezone('${zone}', cast(d.first_day as timestamp))`,
    );
    const rawEnd = this.toEpoch(
      `timezone('${zone}', cast(case ${step} end as timestamp))`,
    );
    const [first, last] = spanInfo.clipped
      ? [
          `greatest(${start}, ${rawStart})`,
          `greatest(${start}, ${rawStart}, least(${end}, ${rawEnd}))`,
        ]
      : [rawStart, `greatest(${rawStart}, ${rawEnd})`];

    return {
      firstDay: `, cast(replace(${text.replaceAll("d.k", "keyed.k")}, '_', '-') as date) as first_day`,
      se: `case when d.first_day is null then ${end} else ${last} end`,
      ss: `case when d.first_day is null then ${start} else ${first} end`,
    };
  }

  // 🌎 Public Methods

  /**
   * Whether a level can give During keys, whose groups are measured over their
   * own periods.
   */
  public isSpanned(level: EventGroupLevel): boolean {
    const during = (entry: string): boolean =>
      this.periodsService.normalizeField(entry).startsWith(DURING_FIELD_PREFIX);

    return (
      this.periodsService.periodOf(level.field) !== null ||
      ((level.field === "" || level.field === ALL_TAGS_FIELD) &&
        level.tags.some((entry) => during(entry)))
    );
  }

  /**
   * Measures each group of the matched events, keyed by its group key; with no
   * relation, the whole set under an empty key. A set with no events has no
   * group.
   */
  public async measure(
    context: MeasureContext,
  ): Promise<Map<string, GroupMeasures>> {
    const { catalog, index, relation } = context;
    const { parameters, source } = this.toSource(context);
    const statement = this.measureSqlService.compile({
      columns: context.columns,
      index,
      measures: this.measuresService.collectMeasures(
        [...context.metrics, ...context.sortMetrics],
        catalog,
      ),
      places: context.places,
      source,
      suffixes: new Map(
        context.tags.map((tag) => [tag, this.listSuffixes(tag, index)]),
      ),
      timezone: context.timezone,
    });
    const rows = new Map<string, MeasureRow>();

    // One at a time, so each has the session's whole memory cap.
    for (const sql of statement.statements) {
      for (const row of await this.eventsService.query<MeasureRow>(
        sql,
        parameters,
      )) {
        const key = String(row["k"]);

        rows.set(key, { ...rows.get(key), ...row });
      }
    }

    const measured = new Map<string, GroupMeasures>(
      [...rows].map(([key, row]) => [
        key,
        this.toMeasures(row, statement, context),
      ]),
    );

    if (relation === null && !measured.has("")) {
      measured.set("", this.toMeasures(undefined, statement, context));
    }

    await this.appendDays(measured, context);

    return measured;
  }

  /**
   * Orders first-level groups using standard sort levels and any catalog metric levels.
   */
  public orderGroups(
    nodes: readonly GroupNode[],
    sort: ParsedCalendarSort,
    ranks: TagRanks,
  ): GroupNode[] {
    if (sort.groupLevels.length === 0) {
      return [...nodes];
    }

    const levels: readonly CalendarSortLevel[] =
      sort.sortMetrics.length === 0
        ? sort.eventLevels.map((level) => ({ kind: "standard", level }))
        : sort.groupLevels;

    return nodes.toSorted((left, right) =>
      this.compareGroupNodes([left, right], levels, ranks),
    );
  }

  /**
   * Resolves the measurement span from the filter dates or the matched events' day bounds.
   */
  public resolveSpan(
    dates: DateRange | null,
    bounds: DateRange | null,
    timezone: string,
  ): ResolvedSpan {
    const days = dates ?? bounds;

    return {
      clipped: dates !== null,
      span: days === null ? { end: 0, start: 0 } : this.toSpan(days, timezone),
    };
  }

  /**
   * Converts a local date range to an epoch-millisecond span.
   */
  public toSpan(dates: DateRange, timezone: string): MeasuredSpan {
    const start = this.zonedDaysService.readZonedStart(dates[0], timezone);
    const end = this.zonedDaysService.readZonedStart(
      this.zonedDaysService.shiftDay(dates[1], 1),
      timezone,
    );

    return { end, start };
  }
}
