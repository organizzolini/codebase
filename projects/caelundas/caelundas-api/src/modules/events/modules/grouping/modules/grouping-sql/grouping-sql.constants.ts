// 🔐 Private Constants

// 🔑 Public Constants

/** The period columns of a part that names none. */
export const NO_PERIOD_SQL =
  "cast(null as timestamp) as from_day, cast(null as timestamp) as next_day";

/** The periods of one day a key can name. */
export const DAY_PERIODS = ["day", "month", "week", "weekday", "year"] as const;

/** Each event's tags joined to themselves and every tag above them. */
export const toTaggedSql = (links: string): string =>
  `select l.calendar_event_id as event_id, g.key as group_key from ${links} l join attribute_trees t on t.descendant_id = l.attribute_id join attributes g on g.id = t.ancestor_id`;
