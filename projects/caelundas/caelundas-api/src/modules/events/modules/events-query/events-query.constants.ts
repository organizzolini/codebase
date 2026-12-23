import type { DateRange } from "../../../filtering/filtering.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Zone used when the dataset holds no event. */
export const DEFAULT_TIMEZONE = "UTC";

/** Only the columns read after the filter, so the set stays small. */
export const FILTERING_SELECT = `select e.id, e.name, e.start, e."end", e.start_local_day, e.end_local_day, e.start_local_hour, e.timezone from calendar_events e`;

/** The dataset's most common zone. */
export const PRIMARY_TIMEZONE_SQL =
  "select e.timezone from calendar_events e group by e.timezone order by count(*) desc, e.timezone limit 1";

/** The tag links of every event. */
export const EVERY_LINK = "calendar_event_tags";

/** The tag links of the filtered events, skipping other years' files. */
export const FILTERED_LINKS =
  "(select l.calendar_event_id, l.tag_id, l.start from calendar_event_tags l where l.start >= (select min(start) from filtering) and l.start <= (select max(start) from filtering) and l.calendar_event_id in (select id from filtering))";

/** The measures that read the span their events are measured over. */
export const SPAN_AGGREGATES: ReadonlySet<string> = new Set([
  "clipped-sum",
  "clipped-union",
  "period",
]);

/** Each tag's events, counting every tag above it too, over `links`. */
export const toFacetCountsSql = (links: string): string =>
  `select d.tag_id, count(*) as count from (select t.ancestor_id as tag_id, l.calendar_event_id from ${links} l join tag_trees t on t.descendant_id = l.tag_id group by 1, 2) d group by d.tag_id`;

/**
 * The events of `alias` touching the days, which the file statistics prune by.
 * The days are checked calendar days, so they are written in.
 */
export const toOverlapSql = (alias: string, [first, last]: DateRange): string =>
  `${alias}.end_local_day >= cast('${first}' as date) and ${alias}.start_local_day <= cast('${last}' as date)`;
