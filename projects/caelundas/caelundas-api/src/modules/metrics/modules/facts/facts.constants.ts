// 🔐 Private Constants

// 🔑 Public Constants

/** The slug of the group whose filters hold one local day's facts. */
export const FACTS_DAY_GROUP = "day";

/** The slug of the measure whose fact says a day had events at all. */
export const FACTS_PRESENCE_MEASURE = "events";

/** The calendar fields the facts group by, each a local day rolled up. */
export const FACTS_FIELDS = ["day", "month", "week", "year"] as const;

/** SQL over a day `p.day` writing the key of each calendar field a group reads. */
export const FACTS_KEYS: Record<(typeof FACTS_FIELDS)[number], string> = {
  day: "'day_' || replace(cast(p.day as text), '-', '_')",
  month: "'month_' || replace(left(cast(p.day as text), 7), '-', '_')",
  week: "'week_' || replace(cast(p.day - cast(extract(dow from p.day) as integer) as text), '-', '_')",
  year: "'year_' || left(cast(p.day as text), 4)",
};

/** What an operator of an expression tree becomes in SQL, its operands filled in; a zero divisor reads none. */
export const FACTS_OPERATORS = {
  add: (left: string, right: string) => `(${left} + ${right})`,
  coalesce: (left: string, right: string) => `coalesce(${left}, ${right})`,
  divide: (left: string, right: string) => `(${left} / nullif(${right}, 0))`,
  greatest: (left: string, right: string) => `greatest(${left}, ${right})`,
  least: (left: string, right: string) => `least(${left}, ${right})`,
  multiply: (left: string, right: string) => `(${left} * ${right})`,
  percent: (left: string, right: string) =>
    `(100 * ${left} / nullif(${right}, 0))`,
  subtract: (left: string, right: string) => `(${left} - ${right})`,
} as const;
