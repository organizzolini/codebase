import { DURATION_BUCKETS } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { DURATION_MINUTES_SQL } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The periods of one day a key can name. */
export const DAY_PERIODS = ["day", "month", "week", "weekday", "year"] as const;

/** A level no event falls in any group of. */
export const EMPTY_RELATION_SQL =
  "select e.id as event_id, e.name as group_key from calendar_events e where false";

/** Links starting within the events' starts, so other years are skipped. */
export const WITHIN_STARTS_SQL =
  'l."start" >= (select min(start) from calendar_events) and l."start" <= (select max(start) from calendar_events)';

/** Each event's tags joined to themselves and every tag above them. */
export const TAGGED_SQL =
  "select l.calendar_event_id as event_id, g.key as group_key from calendar_event_tags l join tag_trees t on t.descendant_id = l.tag_id join tags g on g.id = t.ancestor_id";

/** The duration bucket key of an event; none for a negative duration. */
export const DURATION_KEY_SQL = `select e.id as event_id, case ${[
  ...DURATION_BUCKETS,
]
  .toReversed()
  .map(
    ({ minimum, value }) =>
      `when ${DURATION_MINUTES_SQL} >= ${String(minimum)} then 'duration_${value}'`,
  )
  .join(
    " ",
  )} end as group_key from calendar_events e where ${DURATION_MINUTES_SQL} >= 0`;
