// 🏷️ Types

import type { ComposedCandidate } from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  commentInputSchema,
  rankOptionsSchema,
} from "./rank-candidates.constants";
import type { z } from "zod";

/** The commentary the model wrote for one candidate. */
export interface CandidateCommentary {
  /** The 0-based index in the candidates given; the prompt numbers from 1. */
  readonly candidate: number;
  readonly commentary: string;
  readonly form: string;
  readonly rationale: string;
}

/** A commentary that passed its checks, or the reason it did not. */
export type CheckedCommentary =
  | { readonly commentary: Commentary }
  | { readonly reason: string };

/** The two fields the model writes for a candidate. */
export interface Commentary {
  readonly commentary: string;
  readonly rationale: string;
}

/** A candidate left without commentary, and why. */
export interface CommentaryFailure {
  /** The 0-based index in the candidates given. */
  readonly candidate: number;
  readonly reason: string;
}

/** What a request found: commentary per candidate, or that none was possible. */
export interface CommentedCandidates {
  /** One commentary per candidate that has one, in the order given. */
  readonly commented: CandidateCommentary[];

  /** The candidates the model could not give commentary. */
  readonly failed: CommentaryFailure[];

  /** The model that wrote, null when no request was sent. */
  readonly model: null | string;

  /** Whether there was a candidate to comment on. */
  readonly outcome: "commented" | "no-candidates";

  /** Requests sent, one per call at most. */
  readonly requests: number;

  /** The implementation that wrote, null when no request was sent. */
  readonly version: null | string;
}

/** What a commentary request is told; the candidates are ranked ones. */
export type CommentInput = z.input<typeof commentInputSchema> & {
  readonly candidates: readonly RankedCandidate[];
};

/** How a candidate scored on each component, each between 0 and 1. */
export interface RankComponents {
  /** Plausibility of the sound; the neutral value when unrated. */
  readonly phonotactic: number;

  /** Whether a pronunciation was scored, else the neutral value stands in. */
  readonly phonotacticScored: boolean;

  /** How widely the affixes it applies are used. */
  readonly productivity: number;

  /** Part similarities, the affix's weighed down. */
  readonly semantic: number;
}

/** A composed candidate with its score, components and place. */
export interface RankedCandidate {
  readonly candidate: ComposedCandidate;
  readonly components: RankComponents;

  /** The place from 1, best first; unchanged when a list is filtered. */
  readonly rank: number;

  /** The weighted mean of the components, between 0 and 1. */
  readonly score: number;
}

/** How candidates are scored. */
export type RankOptions = z.input<typeof rankOptionsSchema>;
