// 🏷️ Types

import type {
  DECISIONS,
  importReviewInputSchema,
} from "./import-review.constants";
import type { z } from "zod";

/** What applying one row changed. */
export interface Applied {
  /** True if the candidate is approved and still has no definition. */
  readonly awaitingDefinition: boolean;

  /** Whether the coinage was recorded or given a newer definition. */
  readonly coinage: "created" | "revised" | null;

  /** Whether the decision row was new, changed or already so. */
  readonly decision: "inserted" | "unchanged" | "updated";
}

/** An outcome of a row that was applied. */
export type AppliedOutcome = Extract<EntryOutcome, { kind: "applied" }>;

/** An approved candidate that has no definition yet. */
export interface AwaitingDefinition {
  /** The candidate's uuid. */
  readonly candidateId: string;

  /** The candidate's spelling. */
  readonly form: string;

  /** The row's place in the file. */
  readonly row: number;
}

/** A decision a person may mark a candidate with. */
export type Decision = (typeof DECISIONS)[number];

/** What an import did with the rows of one decision. */
export interface DecisionTally {
  /** Rows recorded for the first time. */
  imported: number;

  /** Rows whose decision, definition or coinage already matched. */
  unchanged: number;

  /** Rows whose decision, definition or coinage changed. */
  updated: number;
}

/** What the import did with one section of the file. */
export type EntryOutcome =
  | {
      readonly applied: Applied;
      readonly form: string;
      readonly kind: "applied";
      readonly row: ReviewRow;
    }
  | { readonly issue: ReviewRowIssue; readonly kind: "error" }
  | { readonly kind: "skipped" };

/** The text of a marked-up review file. */
export type ImportReviewInput = z.input<typeof importReviewInputSchema>;

/** What an import recorded, left alone, and refused. */
export interface ImportReviewSummary {
  /** Counts for the rows marked approved. */
  readonly approved: DecisionTally;

  /** Approved candidates with no written definition, from this file or before. */
  readonly awaitingDefinition: readonly AwaitingDefinition[];

  /** True if any decision or coinage was written. */
  readonly changed: boolean;

  /** Coinages recorded for the first time and coinages given a newer definition. */
  readonly coinages: { readonly recorded: number; readonly revised: number };

  /** Rows that were not imported, in file order. */
  readonly errors: readonly ReviewRowIssue[];

  /** Counts for the rows marked rejected. */
  readonly rejected: DecisionTally;

  /** How many sections the file holds. */
  readonly rows: number;

  /** Rows marked pending, which record nothing. */
  readonly skipped: number;

  /** The survey the file's header names, null if none. */
  readonly surveyId: null | string;

  /** The summary as text for a person. */
  readonly text: string;
}

/** A file read into rows to apply and rows that failed. */
export interface ParsedReview {
  /** One entry per section, in file order: a row to apply or an issue. */
  readonly entries: readonly (ReviewRow | ReviewRowIssue)[];

  /** The survey the header names, null if it names none. */
  readonly surveyId: null | string;
}

/** Why a section cannot be read. */
export interface Problem {
  /** False if the heading is malformed or the Candidate line is missing. */
  readonly identified: boolean;

  /** What is wrong. */
  readonly message: string;
}

/** A section read into an entry. */
export interface ReadSection {
  /** The row to apply, or the issue. */
  readonly entry: ReviewRow | ReviewRowIssue;

  /** False if the heading is malformed or the Candidate line is missing. */
  readonly identified: boolean;
}

/** A row read from the file whose decision can be applied. */
export interface ReviewRow {
  /** The candidate's uuid, which identifies the row. */
  readonly candidateId: string;

  /** The decision the person marked. */
  readonly decision: Decision;

  /** The definition the person wrote, empty if none. */
  readonly definition: string;

  /** The spelling in the heading. */
  readonly form: string;

  /** The line of the row's heading, from one. */
  readonly line: number;

  /** The row's place in the file, from one. */
  readonly row: number;
}

/** A row that could not be imported, and why. */
export interface ReviewRowIssue {
  /** The candidate the row names, if it named a uuid. */
  readonly candidateId: null | string;

  /** The line of the row's heading, from one. */
  readonly line: number;

  /** Why the row was not imported. */
  readonly message: string;

  /** The row's place in the file, from one. */
  readonly row: number;
}

/** A section as written: its heading and the lines under it. */
export interface Section {
  /** The lines under the heading, to the next heading. */
  readonly body: readonly string[];

  /** The heading line. */
  readonly heading: string;

  /** The heading's line, from one. */
  readonly line: number;
}

/** A candidate as the import finds it. */
export interface Target {
  /** The coinage's definition, null if the candidate is not a coinage. */
  readonly coinageDefinition: null | string;

  /** The recorded decision's definition, null if none. */
  readonly decisionDefinition: null | string;

  /** The candidate's spelling. */
  readonly form: string;

  /** True if the candidate is an empty semantic cell, which has no word to approve. */
  readonly isCell: boolean;

  /** The survey the candidate belongs to. */
  readonly surveyId: string;
}
