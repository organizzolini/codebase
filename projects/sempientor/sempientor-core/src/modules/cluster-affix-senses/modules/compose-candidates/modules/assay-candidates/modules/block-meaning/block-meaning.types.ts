// 🏷️ Types

import type { blockMeaningInputSchema } from "./block-meaning.constants";
import type { MorphemeKind } from "@codebase/sempientor-db";
import type { z } from "zod";

/** What a judge's reply did to a group of candidates. */
export interface AppliedJudgments {
  readonly blocked: BlockedCandidate[];
  readonly judgments: VerdictToRecord[];

  /** Candidates in the group the reply left pending. */
  readonly unjudged: number;
}

/** A candidate the judge found a different word already carries. */
export interface BlockedCandidate {
  readonly candidateId: string;
  readonly form: string;

  /** The similar senses the judge named, best match first. */
  readonly senseIds: readonly string[];
}

/** What a meaning blocking run is asked. */
export type BlockMeaningInput = z.input<typeof blockMeaningInputSchema>;

/** What one run did; counts cover the pending candidates it took. */
export interface BlockMeaningSummary {
  /** The candidates the judge failed, with the senses it named. */
  readonly blocked: readonly BlockedCandidate[];

  /** Embedding requests the run sent. */
  readonly embedRequests: number;

  /** Candidates failed: a different word carries the meaning. */
  readonly failed: number;

  /** Judging requests the run sent. */
  readonly judgeRequests: number;

  /** Last form to page after; after a quota stop, last judged. */
  readonly lastForm: null | string;

  /** The model that judged. */
  readonly model: string;

  /** Candidates passed: no different word carries the meaning. */
  readonly passed: number;

  /** Pending candidates the run took, whatever came of them. */
  readonly pending: number;

  /** Whether the daily quota ended the run before it finished. */
  readonly quotaExhausted: boolean;

  /** Candidates left pending because the reply omitted or garbled them. */
  readonly unjudged: number;

  /** Candidates left pending because the search found no sense to judge. */
  readonly unsearched: number;

  /** The implementation that judged. */
  readonly version: string;
}

/** A candidate's text: its form and the description built from its parts. */
export interface CandidateDescription {
  readonly candidateId: string;
  readonly description: string;
  readonly form: string;

  /** The forms of the candidate's roots, whose own senses are no blocker. */
  readonly rootForms: readonly string[];
}

/** A sense of an existing word, near a candidate in meaning. */
export interface Neighbor {
  readonly gloss: string;
  readonly lemma: string;
  readonly partOfSpeech: string;
  readonly senseId: string;
}

/** A candidate with the similar senses the judge will see. */
export interface NeighboredCandidate extends CandidateDescription {
  readonly neighbors: readonly Neighbor[];
}

/** One part of a candidate with what describes it. */
export interface PartRow {
  readonly candidateId: string;

  /** The definition of the affix sense applied, null for a root. */
  readonly definition: null | string;
  readonly form: string;

  /** Glosses of the words spelled as the root, empty for an affix. */
  readonly glosses: readonly string[];
  readonly kind: MorphemeKind;
}

/** A run's tally while it works, which a summary is made from. */
export interface Run {
  readonly blocked: BlockedCandidate[];
  embedRequests: number;
  judged: number;
  judgeRequests: number;
  lastProcessed: string | undefined;
  quotaExhausted: boolean;
  unjudged: number;
  unsearched: number;
}

/** One verdict on a candidate and the input it was judged from. */
export interface VerdictToRecord {
  readonly candidateId: string;
  readonly input: string;
  readonly verdict: "failed" | "passed";
}
