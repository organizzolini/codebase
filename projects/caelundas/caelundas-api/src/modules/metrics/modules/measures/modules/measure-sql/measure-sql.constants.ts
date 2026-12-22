// 🔐 Private Constants

// 🔑 Public Constants

/** The aggregates of every group, in the first statement. */
export const BASE_AGGREGATES: readonly string[] = [
  "e.k",
  "cast(count(*) as double precision) as events",
  "cast(min(e.f) as double precision) as first_start",
  "cast(min(e.t) as double precision) as first_end",
  "cast(sum(e.minutes) as double precision) as minutes",
];

/** The distinct tags of each group's events, counted in two groupings. */
export const DISTINCT_TAGS_SQL =
  "select d.k, cast(count(*) as double precision) as v from (select e.k, l.tag_id from spanned e join calendar_event_tags l on l.calendar_event_id = e.id group by e.k, l.tag_id) as d group by d.k";
