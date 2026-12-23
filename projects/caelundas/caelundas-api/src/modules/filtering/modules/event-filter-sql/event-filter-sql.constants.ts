import { NUMBER_OPERATORS } from "../../event-filter-rule.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** An event's whole minutes, rounded down; none with an open edge, which has no epoch and which DuckDB refuses to subtract. */
export const toMinutesSql = (alias: string): string =>
  `floor((extract(epoch from ${alias}."end") - extract(epoch from ${alias}.start)) / 60)`;

/** An event's length to compare: its minutes, infinite with an open edge. */
export const toLengthSql = (alias: string): string =>
  `coalesce(${toMinutesSql(alias)}, 'infinity'::double precision)`;

/** The length of an event `e`. */
export const LENGTH_SQL = toLengthSql("e");

/** The hour an event ends in, in its own zone; none for an open end. */
export const END_HOUR_SQL = `extract(hour from timezone(e.timezone, e."end"))`;

/** Each numeric operator's comparison; neq is equality, then negated. */
export const COMPARISON_OPERATORS_SQL: Readonly<Record<string, string>> = {
  [NUMBER_OPERATORS.EQ]: "=",
  [NUMBER_OPERATORS.GT]: ">",
  [NUMBER_OPERATORS.GTE]: ">=",
  [NUMBER_OPERATORS.LT]: "<",
  [NUMBER_OPERATORS.LTE]: "<=",
  [NUMBER_OPERATORS.NEQ]: "=",
};
