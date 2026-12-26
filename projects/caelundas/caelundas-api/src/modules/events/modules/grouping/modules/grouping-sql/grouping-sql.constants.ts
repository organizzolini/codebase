import { toExternalKeySql } from "../../../../../attributes/attributes.utilities";

// 🔐 Private Constants

// 🔑 Public Constants

/** The periods of one day a key can name. */
export const DAY_PERIODS = [
  "century",
  "day",
  "decade",
  "month",
  "week",
  "weekday",
  "year",
] as const;

/** Each event's attributes joined to themselves and every attribute above them. */
export const toAttributedSql = (links: string): string =>
  `select l.calendar_event_id as event_id, ${toExternalKeySql("g.key")} as group_key from ${links} l join attribute_trees t on t.descendant_id = l.attribute_id join attributes g on g.id = t.ancestor_id`;
