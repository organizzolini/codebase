// ♟️ Constants

import { postgresEnvironmentSchema } from "@codebase/persistence";

// Database packages use the domain name as their shared Postgres project key.
export const DATABASE_PROJECT = "affirmancy-db".replace(/-db$/u, "");

// The Postgres connection variables, spread into the environment schema of each
// application that connects to this database.
export const DATABASE_ENVIRONMENT_SHAPE = postgresEnvironmentSchema({
  project: "affirmancy",
});

/** The words a title keeps lower case unless they begin or end it. */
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
