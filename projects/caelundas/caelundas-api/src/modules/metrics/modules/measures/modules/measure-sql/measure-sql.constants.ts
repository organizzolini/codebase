// 🔐 Private Constants

// 🔑 Public Constants

/** The columns every group has, ahead of the measures'. */
export const BASE_COLUMNS: readonly string[] = [
  "events",
  "first_start",
  "first_end",
  "minutes",
];

/** The aggregates of every group, giving {@link BASE_COLUMNS}. Groups sort by the first edges, so an open one is infinite. */
export const BASE_AGGREGATES: readonly string[] = [
  "e.k",
  "cast(count(*) as double precision) as events",
  "cast(min(coalesce(e.f, '-infinity'::double precision)) as double precision) as first_start",
  "cast(min(coalesce(e.t, 'infinity'::double precision)) as double precision) as first_end",
  "cast(sum(e.minutes) as double precision) as minutes",
];

/** The number `named` gives an event's name. */
export const NAME_VALUE = "named.n";
