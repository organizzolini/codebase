import { DURATION_BUCKETS } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { DURATION_SQL } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The periods of one day a key can name. */
export const DAY_PERIODS = ["day", "month", "week", "weekday", "year"] as const;

/** The first day any event of a relation starts or ends on, open edges left out. */
export const toFirstDaySql = (alias: string): string =>
  `min(case when isfinite(${alias}.start_local_day) then ${alias}.start_local_day when isfinite(${alias}.end_local_day) then ${alias}.end_local_day end)`;

/** The last day any event of a relation starts or ends on, open edges left out. */
export const toLastDaySql = (alias: string): string =>
  `max(case when isfinite(${alias}.end_local_day) then ${alias}.end_local_day when isfinite(${alias}.start_local_day) then ${alias}.start_local_day end)`;

/** A level no event falls in any group of. */
export const EMPTY_RELATION_SQL =
  "select e.id as event_id, e.name as group_key from calendar_events e where false";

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
      `when ${DURATION_SQL} >= ${String(minimum)} then 'duration_${value}'`,
  )
  .join(
    " ",
  )} end as group_key from calendar_events e where ${DURATION_SQL} >= 0`;
