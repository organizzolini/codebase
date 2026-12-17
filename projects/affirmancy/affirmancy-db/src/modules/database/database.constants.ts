import { postgresEnvironmentSchema } from "@codebase/persistence";

import type { ValueTransformer } from "typeorm";

// 🔐 Private Constants

// 🔑 Public Constants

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

/** Reads bigint columns as numbers; Postgres sends them as strings. */
export const BIGINT_NUMBER_TRANSFORMER = {
  from: (value: null | number | string): null | number =>
    value === null ? null : Number(value),
  to: (value: unknown): unknown => value,
} satisfies ValueTransformer;

/** Reads numeric columns as numbers; Postgres sends them as strings. */
export const NUMERIC_NUMBER_TRANSFORMER = {
  from: (value: null | string): null | number =>
    value === null ? null : Number(value),
  to: (value: unknown): unknown => value,
} satisfies ValueTransformer;
