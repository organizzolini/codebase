// 🔐 Private Constants

// 🔑 Public Constants

/** The word a label of digits, such as "3 PM", compares by: ahead of letters. */
export const NUMBER_WORD = "0";

/** The words a week's label begins with. */
export const WEEK_WORDS = "Week of";

/** The own order of a group of no tag: its key decides, after the tags. */
export const NO_TAG_PLACE = 1_000_000_000;

/** The own order of the group of events with none of the level's keys: last. */
export const OTHER_PLACE = 2_000_000_000;

/** A group's key without the prefix saying which of an event's days it reads. */
export const KEY_BODY_SQL =
  "case when substr(j.k, 2, 7) = 'during_' then substr(j.k, 9) when substr(j.k, 2, 4) = 'end_' then substr(j.k, 6) else substr(j.k, 2) end";

/** The measured columns a reserved sort key orders groups by. */
export const MEASURED_COLUMNS = {
  count: "events",
  duration: "minutes",
  end: "first_end",
  start: "first_start",
} as const;

/** The part of a key's body at a place, from 1. */
export const toPartSql = (at: number): string =>
  `split_part(m.body, '_', ${String(at)})`;

/** The number a part of a key's body holds. */
export const toNumberSql = (at: number): string =>
  `cast(${toPartSql(at)} as integer)`;

/** A `case` of the value `subject` matches, `other` or null else. */
export const toCaseSql = (
  subject: string,
  pairs: readonly (readonly [number | string, string])[],
  other = "null",
): string =>
  `case ${subject} ${pairs.map(([when, then]) => `when ${String(when)} then ${then}`).join(" ")} else ${other} end`;
