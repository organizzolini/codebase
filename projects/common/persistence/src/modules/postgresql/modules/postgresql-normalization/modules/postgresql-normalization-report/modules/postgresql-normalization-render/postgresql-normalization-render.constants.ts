import type { PostgresNormalizationUnjudged } from "../../../../postgresql-normalization.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How sure the facts of each part are. */
export const POSTGRES_NORMALIZATION_LEGEND =
  "A fully denormalized fact holds in every row tested, or the database keeps it so. A partially denormalized one fails in a few rows, and a score of 1.00 would be always. A possibly denormalized one is a guess from the schema that no rows have settled. A doubtfully denormalized one follows from free text, and counts toward neither the repeated cells nor the normal form.";

/** What the Markdown report says of itself. */
export const POSTGRES_NORMALIZATION_INTRODUCTION = [
  "Written by the `postgresql-normalization-measure` command, so do not edit it by hand.",
  "It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits, and an estimated one comes from a sample of the rows.",
  POSTGRES_NORMALIZATION_LEGEND,
];

/** The headings of a table of facts. */
export const POSTGRES_NORMALIZATION_FACT_HEADINGS = [
  "Repeated fact",
  "How much",
] as const;

/** The end of each part's title, after how sure it is. */
export const POSTGRES_NORMALIZATION_PART_TITLE = " denormalized:";

/** The heading of what was not tested. */
export const POSTGRES_NORMALIZATION_UNTESTED_HEADING = "## Not tested";

/** What a report without tables says. */
export const POSTGRES_NORMALIZATION_NO_TABLES = "No tables were read.";

/** Why a table has no normal form, in words. */
export const POSTGRES_NORMALIZATION_UNJUDGED_REASONS: Readonly<
  Record<PostgresNormalizationUnjudged, string>
> = {
  "no rows": "it holds no rows",
  "not tested": "its rows were not tested",
  "no unique key": "it has no unique key",
  "schema only": "only the schema was read",
  undecided: "no dependency was decided",
};
