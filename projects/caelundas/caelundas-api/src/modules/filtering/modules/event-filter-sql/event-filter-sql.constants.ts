import { NUMBER_OPERATORS } from "../event-filter-calendar-fields/event-filter-calendar-fields.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** An event's whole minutes, rounded down as the event record's are. */
export const DURATION_MINUTES_SQL = `floor(extract(epoch from (e."end" - e."start")) / 60)`;

/** The hour an event ends in, in its own zone. */
export const END_HOUR_SQL = `extract(hour from timezone(e.timezone, e."end"))`;

/** Each numeric operator's comparison; neq is equality, then negated. */
export const COMPARISON_OPERATORS_SQL: Readonly<Record<string, string>> = {
  [NUMBER_OPERATORS.eq]: "=",
  [NUMBER_OPERATORS.gt]: ">",
  [NUMBER_OPERATORS.gte]: ">=",
  [NUMBER_OPERATORS.lt]: "<",
  [NUMBER_OPERATORS.lte]: "<=",
  [NUMBER_OPERATORS.neq]: "=",
};
