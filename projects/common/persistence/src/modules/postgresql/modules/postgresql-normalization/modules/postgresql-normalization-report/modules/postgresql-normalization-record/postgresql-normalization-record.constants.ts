import {
  POSTGRES_NORMALIZATION_KEY_PARTS,
  POSTGRES_NORMALIZATION_LISTS,
  POSTGRES_NORMALIZATION_PAIRS,
} from "../../../postgresql-normalization-candidates/postgresql-normalization-candidates.constants";

import type { PostgresNormalizationCandidate } from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationRecordComparison } from "./postgresql-normalization-record.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the section for a pull request says first. */
export const POSTGRES_NORMALIZATION_COMPARISON_INTRODUCTION =
  "A table repeats a fact when the same thing is written in many rows. This compares the tables with the report recorded last. A confirmed finding holds in every row tested, or the database keeps it so. An almost true one fails in a few rows. A suspected one is a guess that no rows have settled.";

/** The parts of that section, in order. */
export const POSTGRES_NORMALIZATION_COMPARISON_PARTS: readonly {
  readonly introduction: string;
  readonly part: keyof PostgresNormalizationRecordComparison;
  readonly title: string;
}[] = [
  {
    introduction:
      "The recorded report does not have these, or only suspected them.",
    part: "new",
    title: "New",
  },
  {
    introduction:
      "The recorded report has these, and they are no longer there. Any count is the recorded one.",
    part: "gone",
    title: "Gone",
  },
];

/** Kinds that the schema alone shows, whatever the rows hold. */
export const POSTGRES_NORMALIZATION_SCHEMA_KINDS: ReadonlySet<
  PostgresNormalizationCandidate["kind"]
> = new Set<PostgresNormalizationCandidate["kind"]>([
  "derived-column",
  "repeated-group",
]);

/** Starts of reasons that leave out only what several columns decide. */
export const POSTGRES_NORMALIZATION_SEVERAL_REASONS: readonly string[] = [
  POSTGRES_NORMALIZATION_KEY_PARTS,
  POSTGRES_NORMALIZATION_LISTS,
  POSTGRES_NORMALIZATION_PAIRS,
];
