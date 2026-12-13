// 🏷️ Types

import type { MorphemeKind } from "@codebase/sempientor-db";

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
/** A candidate's text: its form and the description built from its parts. */
export interface CandidateDescription {
  readonly candidateId: string;
  readonly description: string;
  readonly form: string;

  /** The forms of the candidate's roots, whose own senses are no blocker. */
  readonly rootForms: readonly string[];
}

/** What one judging request did. */
export interface JudgedBatch {
  /** Readings the request carried, rated or not. */
  readonly attempted: number;

  /** Readings the reply rated and the run recorded. */
  readonly judged: number;

  /** Ids of the readings the reply left unrated. */
  readonly unrated: readonly string[];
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

/** A reading with its composed gloss and the word nearest it. */
export interface PendingReading {
  readonly form: string;
  readonly gloss: null | string;
  readonly id: string;
  readonly nearestLemma: null | string;
  readonly nearestSimilarity: null | number;
}

/** What one placing batch did. */
export interface PlacedBatch {
  /** Readings placed. */
  readonly count: number;

  /** The id of the last reading placed, null when none was. */
  readonly last: null | string;
}

/** A rating the reply gave one reading. */
export interface RatedReading {
  readonly id: string;
  readonly rating: number;
  readonly verdict: string;
}

/** One verdict on a candidate and the input it was judged from. */
export interface VerdictToRecord {
  readonly candidateId: string;
  readonly input: string;
  readonly verdict: "failed" | "passed";
}
