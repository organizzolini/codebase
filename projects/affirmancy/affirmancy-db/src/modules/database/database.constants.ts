// ♟️ Constants

import { postgresEnvironmentSchema } from "@codebase/persistence";

// Database packages use the domain name as their shared Postgres project key.
export const DATABASE_PROJECT = "affirmancy-db".replace(/-db$/u, "");

// The Postgres connection variables, spread into the environment schema of each
// application that connects to this database.
export const DATABASE_ENVIRONMENT_SHAPE = postgresEnvironmentSchema({
  project: "affirmancy",
});

/** Words a title keeps lower case unless first or last. */
export const TITLE_CASE_MINOR_WORDS: ReadonlySet<string> = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "in",
  "nor",
  "of",
  "on",
  "or",
  "the",
  "to",
  "up",
]);

// ✅ Check constraint patterns, as Postgres regular expressions

/** An emoji base: pictograph blocks, but not alchemical symbols. */
const EMOJI_BASE_PATTERN = String.raw`[\U0001F000-\U0001F6FF\U0001F780-\U0001FAFF\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF\u2194-\u2199\u21A9\u21AA\u3030\u303D\u3297\u3299\u00A9\u00AE\u203C\u2049\u2122\u2139\u24C2\u25AA-\u25FE]`;

/** An emoji base with its optional variation selector and skin tone modifiers. */
const EMOJI_UNIT_PATTERN = String.raw`${EMOJI_BASE_PATTERN}[\uFE0F\U0001F3FB-\U0001F3FF]*`;

/** A keycap: a digit, number sign or asterisk, then U+FE0F and U+20E3. */
const EMOJI_KEYCAP_PATTERN = String.raw`[0-9#*]\uFE0F\u20E3`;

/** One or more keycap digits or joined emoji. */
export const EMOJI_CHECK_PATTERN = String.raw`^(${EMOJI_KEYCAP_PATTERN}|${EMOJI_UNIT_PATTERN}(\u200D${EMOJI_UNIT_PATTERN})*)+$`;

/** The check name shared by every emoji column. */
export const EMOJI_CHECK_NAME = "emoji_characters";

/** The check expression on every emoji column; null passes. */
export const EMOJI_CHECK_EXPRESSION = `"emoji" ~ '${EMOJI_CHECK_PATTERN}'`;

/** Lower-case kebab case: ASCII words joined by single hyphens. */
export const SLUG_CHECK_PATTERN = "^[a-z0-9]+(-[a-z0-9]+)*$";

/** The check name shared by every slug column. */
export const SLUG_CHECK_NAME = "slug_kebab_case";

/** The check expression on every slug column. */
export const SLUG_CHECK_EXPRESSION = `"slug" ~ '${SLUG_CHECK_PATTERN}'`;

/** One or more characters outside white space, U+FE0F and emoji blocks. */
export const SYMBOL_CHECK_PATTERN = String.raw`^[^\s\uFE0F\U0001F300-\U0001F6FF\U0001F780-\U0001FAFF]+$`;

/** The check name of the symbol column. */
export const SYMBOL_CHECK_NAME = "symbol_text_characters";

/** The check expression on every symbol column; null passes. */
export const SYMBOL_CHECK_EXPRESSION = `"symbol" ~ '${SYMBOL_CHECK_PATTERN}'`;
