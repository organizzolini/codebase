// 🏷️ Types

import type { defineCoinagesInputSchema } from "./define-coinages.constants";
import type { z } from "zod";

/** An approved reading that has no definition yet. */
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

/** What one run did; counts cover the approved readings it took. */
export interface DefineCoinagesSummary {
  /** The readings left without a definition, with why. */
  readonly failed: readonly DefinitionFailure[];

  /** Whether the run has no approved reading left to define. */
  readonly finished: boolean;

  /** The model that wrote. */
  readonly model: string;

  /** Whether the daily quota ended the run before it finished. */
  readonly quotaExhausted: boolean;

  /** Requests the run sent. */
  readonly requests: number;

  /** Whether the run picked up an unfinished run of the same arguments. */
  readonly resumed: boolean;

  /** The implementation that wrote. */
  readonly version: string;

  /** Readings given a definition by this run. */
  readonly written: number;
}

/** What one batch of the run is told: the request size, the survey, and the tally. */
export interface DefineContext {
  readonly batchSize: number;
  readonly surveyId: string | undefined;
  readonly tally: DefineTally;
}

/** A run's tally while it works, which a summary is made from. */
export interface DefineTally {
  readonly failed: DefinitionFailure[];
  requests: number;
  written: number;
}

/** A reading the run could not give a definition, and why. */
export interface DefinitionFailure {
  readonly candidateId: string;
  readonly form: string;
  readonly reason: string;
}

/** A reading with the text the writer is shown. */
export interface Described extends AwaitingCandidate {
  /** Its parts in word order, each with what describes it. */
  readonly description: string;
}
