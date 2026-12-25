import type { DateRange } from "../../../filtering/filtering.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The zone every read is in: that of the one place every ingestion observes from. */
export const TIMEZONE = "America/New_York";

/** Only the columns read after the filter, so the set stays small. */
export const FILTERING_SELECT = `select e.id, e.name, e.start, e."end", e.start_local_day, e.end_local_day, e.start_local_hour, e.timezone from calendar_events e`;

/** The attribute links of every event. */
export const EVERY_LINK = "calendar_event_attributes";

/** The attribute links of the filtered events, skipping other years' files. */
export const FILTERED_LINKS =
  "(select l.calendar_event_id, l.attribute_id, l.start from calendar_event_attributes l where l.start >= (select min(start) from filtering) and l.start <= (select max(start) from filtering) and l.calendar_event_id in (select id from filtering))";

/** The measures that read the span their events are measured over. */
export const SPAN_AGGREGATES: ReadonlySet<string> = new Set([
  "clipped-sum",
  "clipped-union",
  "period",
]);

/** Each attribute's events, counting every attribute above it too, over `links`. */
export const toFacetCountsSql = (links: string): string =>
  `select d.attribute_id, count(*) as count from (select t.ancestor_id as attribute_id, l.calendar_event_id from ${links} l join attribute_trees t on t.descendant_id = l.attribute_id group by 1, 2) d group by d.attribute_id`;

/**
 * The events of `alias` touching the days, which the file statistics prune by.
 * The days are checked calendar days, so they are written in.
 */
export const toOverlapSql = (alias: string, [first, last]: DateRange): string =>
  `${alias}.end_local_day >= cast('${first}' as date) and ${alias}.start_local_day <= cast('${last}' as date)`;
