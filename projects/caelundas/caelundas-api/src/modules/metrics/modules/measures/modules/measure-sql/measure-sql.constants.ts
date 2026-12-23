// 🔐 Private Constants

// 🔑 Public Constants

/** The columns every group has, ahead of the measures'. */
export const BASE_COLUMNS: readonly string[] = [
  "events",
  "first_start",
  "first_end",
  "minutes",
];

/** The aggregates of every group, giving {@link BASE_COLUMNS}. */
export const BASE_AGGREGATES: readonly string[] = [
  "e.k",
  "cast(count(*) as double precision) as events",
  "cast(min(e.f) as double precision) as first_start",
  "cast(min(e.t) as double precision) as first_end",
  "cast(sum(e.minutes) as double precision) as minutes",
];

/** The number `named` gives an event's name. */
export const NAME_VALUE = "named.n";
