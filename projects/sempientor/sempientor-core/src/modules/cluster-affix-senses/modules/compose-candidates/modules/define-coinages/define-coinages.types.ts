// 🏷️ Types

import type { defineCoinagesInputSchema } from "./define-coinages.constants";
import type { z } from "zod";

/** An approved candidate that has no definition yet. */
export interface AwaitingCandidate {
  readonly form: string;
  readonly id: string;
}

/** A definition that passed its checks, or the reason it did not. */
export type CheckedDefinition =
  | { readonly definition: string }
  | { readonly reason: string };

/** What a definition run is asked. */
export type DefineCoinagesInput = z.input<typeof defineCoinagesInputSchema>;

/** What one run did; counts cover the approved candidates it took. */
export interface DefineCoinagesSummary {
  /** The candidates left without a definition, with why. */
  readonly failed: readonly DefinitionFailure[];

  /** The model that wrote. */
  readonly model: string;

  /** Whether the daily quota ended the run before it finished. */
  readonly quotaExhausted: boolean;

  /** Requests the run sent. */
  readonly requests: number;

  /** Approved candidates the run took, whatever came of them. */
  readonly taken: number;

  /** Candidates the quota stopped the run before it reached. */
  readonly unattempted: number;

  /** The implementation that wrote. */
  readonly version: string;

  /** Coinages recorded with the definition written for them. */
  readonly written: number;
}

/** A run's tally while it works, which a summary is made from. */
export interface DefineRun {
  readonly failed: DefinitionFailure[];
  quotaExhausted: boolean;
  requests: number;
  written: number;
}

/** A candidate the run could not give a definition, and why. */
export interface DefinitionFailure {
  readonly candidateId: string;
  readonly form: string;
  readonly reason: string;
}

/** A candidate with the text the writer is shown. */
export interface Described extends AwaitingCandidate {
  /** Its parts in word order, each with what describes it. */
  readonly description: string;
}
