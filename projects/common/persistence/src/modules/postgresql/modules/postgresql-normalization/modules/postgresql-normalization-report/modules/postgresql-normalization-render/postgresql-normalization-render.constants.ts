import type { PostgresNormalizationUnjudged } from "../../../../postgresql-normalization.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the Markdown report says of itself. */
export const POSTGRES_NORMALIZATION_INTRODUCTION = [
  "Written by the `postgresql-normalization` command, so do not edit it by hand.",
  "It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.",
  "What is listed under low confidence rests on free text or on empty strings. It counts toward neither the repeated cells nor the normal form.",
];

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
