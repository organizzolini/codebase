import { Injectable } from "@nestjs/common";

import { toMinutesSql } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";

import { FIRST_DAY_SQL, LAST_DAY_SQL } from "./events-span.constants";

import type { DateRange } from "../../../../../filtering/filtering.types";

/**
 * Compiles the spans events are measured over: the read's days and, for During
 * groups, the periods of their keys.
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

  /** An instant in epoch milliseconds, as SQL; none for an open edge. */
  private toEpoch(instant: string): string {
    return `cast(round(cast(extract(epoch from ${instant}) as double precision) * 1000) as double precision)`;
  }

  /** A local day's start in the read's zone, in epoch milliseconds. */
  private toZonedStart(day: string, zone: string): string {
    return this.toEpoch(`timezone(${zone}, cast(${day} as timestamp))`);
  }

  // 🌎 Public Methods

  /**
   * One row of the read's `first_day` and `last_day`: the dates, else the days
   * the events of `events` cover.
   */
  public compileDays(
    dates: DateRange | null,
    events: string,
    parameters: unknown[],
  ): string {
    const first = this.bindDay(dates?.[0], FIRST_DAY_SQL, parameters);
    const last = this.bindDay(dates?.[1], LAST_DAY_SQL, parameters);
    const from = dates === null ? ` from ${events} m` : "";

    return `(select ${first} as first_day, ${last} as last_day${from})`;
  }

  /** An event's instants and whole minutes; an open edge gives none. */
  public compileInstants(): string {
    return `${this.toEpoch("e.start")} as f, ${this.toEpoch('e."end"')} as t, case when isfinite(e.start) and isfinite(e."end") then cast(${toMinutesSql("e")} as bigint) end as minutes, e.start < e."end" as lasting`;
  }

  /**
   * The span each event is measured over, `ss` to `se`: the read's, or for a
   * During key its period, where the periods of `levels` intersect.
   */
  public compilePeriod(
    levels: readonly string[],
    options: Readonly<{ clipped: boolean; zone: string }>,
  ): string {
    if (levels.length === 0) {
      return "s.span_start as ss, s.span_end as se";
    }

    const { clipped, zone } = options;
    const column = (name: string): string =>
      levels.map((level) => `${level}.${name}`).join(", ");
    const from = this.toZonedStart(`greatest(${column("from_day")})`, zone);
    const to = this.toZonedStart(`least(${column("next_day")})`, zone);
    // Given dates clip a period to their own; both engines skip a null.
    const start = clipped
      ? `greatest(s.span_start, ${from})`
      : `coalesce(${from}, s.span_start)`;
    const end = clipped
      ? `least(s.span_end, ${to})`
      : `coalesce(${to}, s.span_end)`;
    const during = levels
      .map((level) => `${level}.from_day is not null`)
      .join(" or ");

    return `(${during}) as during, ${start} as ss, greatest(${start}, ${end}) as se`;
  }

  /** One row of the epoch milliseconds the days of `days` span in the zone. */
  public compileSpan(days: string, zone: string): string {
    return `(select coalesce(${this.toZonedStart("d.first_day", zone)}, 0) as span_start, coalesce(${this.toZonedStart("d.last_day + 1", zone)}, 0) as span_end from ${days} d)`;
  }
}
