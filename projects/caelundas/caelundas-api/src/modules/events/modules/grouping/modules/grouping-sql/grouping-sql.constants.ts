import { DURATION_BUCKETS } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { DURATION_SQL } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";

import type { GroupingSource } from "./grouping-sql.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The relations as the analytical tables name them. */
export const TABLES_SOURCE: GroupingSource = {
  days: "span_days",
  events: "calendar_events",
  links: "calendar_event_tags",
};

/** The period columns of a part that names none. */
export const NO_PERIOD_SQL =
  "cast(null as timestamp) as from_day, cast(null as timestamp) as next_day";

/** The periods of one day a key can name. */
export const DAY_PERIODS = ["day", "month", "week", "weekday", "year"] as const;

/** Each event's tags joined to themselves and every tag above them. */
export const toTaggedSql = (links: string): string =>
  `select l.calendar_event_id as event_id, g.key as group_key from ${links} l join tag_trees t on t.descendant_id = l.tag_id join tags g on g.id = t.ancestor_id`;

/** The duration bucket key of an event; none for a negative duration. */
export const toDurationKeySql = (events: string): string =>
  `select e.id as event_id, case ${[...DURATION_BUCKETS]
    .toReversed()
    .map(
      ({ minimum, value }) =>
        `when ${DURATION_SQL} >= ${String(minimum)} then 'duration_${value}'`,
    )
    .join(" ")} end as group_key from ${events} e where ${DURATION_SQL} >= 0`;
