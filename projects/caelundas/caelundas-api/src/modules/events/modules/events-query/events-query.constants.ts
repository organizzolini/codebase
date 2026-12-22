// 🔐 Private Constants

// 🔑 Public Constants

/** Zone used when the dataset holds no event. */
export const DEFAULT_TIMEZONE = "UTC";

/** The columns of the text values a row of the statement holds. */
export const TEXT_COLUMNS: readonly string[] = [
  "part",
  "k",
  "day",
  "id",
  "zone",
];

/** The columns of the numbers every row of the statement has room for. */
export const NUMBER_COLUMNS: readonly string[] = [
  "n",
  "span_start",
  "span_end",
  "total",
];

/** Only the columns read after the filter, so the set stays small. */
export const MATCHED_SELECT = `select e.id, e.name, e.start, e."end", e.start_local_day, e.end_local_day, e.start_local_hour, e.timezone from calendar_events e`;

/** The dataset's most common zone, read only where `guard` holds. */
export const toPrimaryTimezoneSql = (guard: string): string =>
  `select e.timezone from calendar_events e${guard} group by e.timezone order by count(*) desc, e.timezone limit 1`;

/** The tag links of every event. */
export const LINKS_SELECT =
  "select l.calendar_event_id, l.tag_id, l.start from calendar_event_tags l";

/** Narrows the links to the matched events, skipping other years' files. */
export const MATCHED_LINKS_SQL =
  "l.start >= (select min(start) from matched) and l.start <= (select max(start) from matched) and l.calendar_event_id in (select id from matched)";

/** Each tag's events under `matched` and `links`, every tag above it too. */
export const FACET_COUNTS_SQL =
  "select d.tag_id, count(*) as count from (select t.ancestor_id as tag_id, l.calendar_event_id from links l join tag_trees t on t.descendant_id = l.tag_id group by 1, 2) d group by d.tag_id";
