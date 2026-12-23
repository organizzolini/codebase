import { Injectable } from "@nestjs/common";

import { toMinutesSql } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";
import { DURING_FIELD_PREFIX } from "../../../grouping/grouping.constants";
import {
  toFirstDaySql,
  toLastDaySql,
} from "../../../grouping/modules/grouping-sql/grouping-sql.constants";

import type { DateRange } from "../../../../../filtering/filtering.types";

/**
 * Compiles the zone of a read and the span each event is measured over: the
 * period of its During key, else the whole span.
 */
@Injectable()
export class EventsSpanService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A date as a parameter, or what stands in for it when none is given. */
  private bindDay(
    day: string | undefined,
    fallback: string,
    parameters: unknown[],
  ): string {
    return day === undefined
      ? fallback
      : // DuckDB types a selected parameter only through a cast from text.
        `cast($${String(parameters.push(day))}::text as date)`;
  }

  /** The day text of a During key of one period, from a character on. */
  private toDayText(name: string, from: number, rest = ""): string {
    return `when starts_with(k.key, '${DURING_FIELD_PREFIX}${name}_') then substr(k.key, ${String(from)})${rest}`;
  }

  /** An instant in epoch milliseconds, as SQL; none for an open edge. */
  private toEpoch(instant: string): string {
    return `cast(round(cast(extract(epoch from ${instant}) as double precision) * 1000) as double precision)`;
  }

  /** The first day of the period a During key names. */
  private toFirstDay(): string {
    const text = `case ${this.toDayText("day", 12)} ${this.toDayText("week", 13)} ${this.toDayText("month", 14, " || '_01'")} ${this.toDayText("year", 13, " || '_01_01'")} end`;

    return `cast(replace(${text}, '_', '-') as date)`;
  }

  /** A local day's start in the read's zone, in epoch milliseconds. */
  private toZonedStart(day: string, zone: string): string {
    return this.toEpoch(`timezone(${zone}, cast(${day} as timestamp))`);
  }

  // 🌎 Public Methods

  /**
   * The matched days, their count, and in `scope` the zone with the span the
   * dates or else the matched days cover in it, one row each.
   */
  public compileScope(
    dates: DateRange | null,
    zone: string,
    parameters: unknown[],
  ): string[] {
    const first = this.bindDay(dates?.[0], toFirstDaySql("m"), parameters);
    const last = this.bindDay(dates?.[1], toLastDaySql("m"), parameters);

    return [
      `span_days as (select count(*) as total, ${first} as first_day, ${last} as last_day from matched m)`,
      `scope as materialized (select z.zone, coalesce(${this.toZonedStart("d.first_day", "z.zone")}, 0) as span_start, coalesce(${this.toZonedStart("d.last_day + 1", "z.zone")}, 0) as span_end from span_days d cross join (select ${zone} as zone) z)`,
    ];
  }

  /**
   * `spanned`, the keyed events with their instants, minutes and the span
   * their group is measured over; dates clip a During period to their own.
   * An open edge gives no instant or minutes, so the measures skip it, while
   * clipping to a span takes the span's own edge.
   */
  public compileSpanned(
    options: Readonly<{
      clipped: boolean;
      isSpanned: boolean;
      isThrough: boolean;
    }>,
  ): string[] {
    const { clipped, isSpanned, isThrough } = options;
    // An event ending at its local midnight ends the day before.
    const through = isThrough
      ? `, cast(timezone(d.timezone, case when d."end" > d.start then d."end" - interval '1 millisecond' else d."end" end) as date) as through_day`
      : "";
    const step = ["day", "week", "month", "year"]
      .map(
        (name) =>
          `when starts_with(d.key, '${DURING_FIELD_PREFIX}${name}_') then d.first_day + interval '${name === "week" ? "7 days" : `1 ${name}`}'`,
      )
      .join(" ");
    const rawStart = this.toZonedStart("d.first_day", "s.zone");
    const rawEnd = this.toZonedStart(`case ${step} end`, "s.zone");
    const [first, last] = clipped
      ? [
          `greatest(s.span_start, ${rawStart})`,
          `greatest(s.span_start, ${rawStart}, least(s.span_end, ${rawEnd}))`,
        ]
      : [rawStart, `greatest(${rawStart}, ${rawEnd})`];
    const [ss, se] = isSpanned
      ? [
          `case when d.first_day is null then s.span_start else ${first} end`,
          `case when d.first_day is null then s.span_end else ${last} end`,
        ]
      : ["s.span_start", "s.span_end"];
    const firstDay = isSpanned ? `, ${this.toFirstDay()} as first_day` : "";

    return [
      `dated as (select k.*${firstDay} from keyed k)`,
      `spanned as (select d.*, s.zone, ${this.toEpoch("d.start")} as f, ${this.toEpoch('d."end"')} as t, cast(${toMinutesSql("d")} as bigint) as minutes, d.start < d."end" as lasting, ${ss} as ss, ${se} as se${through} from dated d cross join scope s)`,
    ];
  }
}
