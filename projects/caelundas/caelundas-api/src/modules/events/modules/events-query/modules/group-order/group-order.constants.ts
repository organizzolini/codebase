// 🔐 Private Constants

// 🔑 Public Constants

/** A digit label's word, such as "3 PM": before letters. */
export const NUMBER_WORD = "0";

/** The words a week's label begins with. */
export const WEEK_WORDS = "Week of";

/** Own order of a group of no tag: after tags. */
export const NO_TAG_PLACE = 1_000_000_000;

/** Own order of the keyless events' group: last. */
export const OTHER_PLACE = 2_000_000_000;

/** A group's key without its which-days prefix. */
export const toBodySql = (key: string): string =>
  `case when substr(${key}, 1, 7) = 'during_' then substr(${key}, 8) when substr(${key}, 1, 4) = 'end_' then substr(${key}, 5) else ${key} end`;

/** The part of a key's body at a place, from 1. */
export const toPartSql = (body: string, at: number): string =>
  `split_part(${body}, '_', ${String(at)})`;

/** The number a part of a key's body holds. */
export const toNumberSql = (body: string, at: number): string =>
  `cast(${toPartSql(body, at)} as integer)`;

/** A `case` of the value `subject` matches, `other` or null else. */
export const toCaseSql = (
  subject: string,
  pairs: readonly (readonly [number | string, string])[],
  other = "null",
): string =>
  `case ${subject} ${pairs.map(([when, then]) => `when ${String(when)} then ${then}`).join(" ")} else ${other} end`;
