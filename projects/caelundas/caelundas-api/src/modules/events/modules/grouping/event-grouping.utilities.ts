import type { PeriodKeysSql } from "./event-grouping.types";

// 🌎 Public Functions

/** Writes each period's key over a local day and hour, as SQL. */
export function createPeriodKeysSql(day: string, hour: string): PeriodKeysSql {
  return {
    day,
    hour: `right('0' || ${hour}::text, 2)`,
    month: `substr(${day}, 1, 7)`,
    quarter: `substr(${day}, 1, 4) || '-Q' || ((substr(${day}, 6, 2)::integer + 2) / 3)::text`,
    // The Sunday the week starts on, as the calendar draws weeks.
    week: `(${day}::date - extract(dow from ${day}::date)::integer)::text`,
    weekday: `extract(dow from ${day}::date)::integer::text`,
    year: `substr(${day}, 1, 4)`,
  };
}

// 🔏 Private Functions
