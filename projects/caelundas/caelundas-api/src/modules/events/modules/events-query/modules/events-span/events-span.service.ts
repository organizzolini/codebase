import { Injectable } from "@nestjs/common";

import { toMinutesSql } from "../../../../../filtering/filtering.constants";

import { FIRST_DAY_SQL, LAST_DAY_SQL } from "./events-span.constants";

import type { DateRange } from "../../../../../filtering/filtering.types";
import type { QuerySqlBinder } from "@codebase/persistence";

/**
 * Compiles the span events are measured over: the read's days.
 */
@Injectable()
export class EventsSpanService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
    binder: QuerySqlBinder,
  ): string {
    const [first, last] =
      dates === null
        ? [FIRST_DAY_SQL, LAST_DAY_SQL]
        : dates.map((day) => binder.bind(day, "date"));
    const from = dates === null ? ` from ${events} m` : "";

    return `(select ${first} as first_day, ${last} as last_day${from})`;
  }

  /** An event's instants and whole minutes; an open edge gives none. */
  public compileInstants(): string {
    return `${this.toEpoch("e.start")} as f, ${this.toEpoch('e."end"')} as t, case when isfinite(e.start) and isfinite(e."end") then cast(${toMinutesSql("e")} as bigint) end as minutes, e.start < e."end" as lasting`;
  }

  /** One row of the epoch milliseconds the days of `days` span in the zone. */
  public compileSpan(days: string, zone: string): string {
    return `(select coalesce(${this.toZonedStart("d.first_day", zone)}, 0) as span_start, coalesce(${this.toZonedStart("d.last_day + 1", zone)}, 0) as span_end from ${days} d)`;
  }
}
