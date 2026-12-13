// 🏷️ Types

import type { MorphemeMatchesReason } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type {
  ComposedCandidates,
  ComposeReason,
  Occupant,
} from "../../../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type { RankedCandidate } from "../../rank-candidates.types";
import type { SYNTAX_FORMATS, syntaxInputSchema } from "./syntax.constants";
import type { MorphemeKind } from "@codebase/sempientor-db";
import type { z } from "zod";

/** One ranked coinage, with its parts, scores and commentary. */
export interface SyntaxCandidate {
  /** Whether a lexicon word or the corpus spells it: an existing word, not a coinage. */
  readonly attested: boolean;

  /** The model's account of how the senses compose; null when none was written. */
  readonly commentary: null | string;

  /** Why no commentary was written for it; null when there is one or none was sought. */
  readonly commentaryFailure: null | string;

  /** Occurrences the corpus shows of the form; null when absent. */
  readonly corpusOccurrences: null | number;
  readonly flags: SyntaxFlags;
  readonly form: string;

  /** The lexicon words spelled as it. */
  readonly occupants: Occupant[];
  readonly parts: SyntaxPart[];

  /** The place among the candidates shown, from 1, best first. */
  readonly rank: number;

  /** One sentence on why the parts were joined; null when none was written. */
  readonly rationale: null | string;
  readonly scores: SyntaxScores;

  /** The word already spelled this way; null if none is. */
  readonly wordId: null | string;
}

/** The composed candidates and what the steps that made them noted. */
export interface SyntaxComposition {
  readonly composed: ComposedCandidates;
  readonly notes: string[];
  readonly quotaExhausted: boolean;
}

/** What the screening and the stored reading found; null means it did not check. */
export interface SyntaxFlags {
  /** A model found a different word carries its meaning; never true in a result, which drops those. */
  readonly blockedByMeaning: boolean | null;

  /** The form breaks English spelling; a result that does is hidden. */
  readonly breaksSpelling: boolean;

  /** The form is a word, but no sense of it is near the meaning. */
  readonly newSense: boolean;

  /** The base word's part of speech is one the affix sense selects; null when no reading is stored. */
  readonly partOfSpeechMatches: boolean | null;
}

/** An output format. */
export type SyntaxFormat = (typeof SYNTAX_FORMATS)[number];

/** What a request may be told. */
export type SyntaxInput = z.input<typeof syntaxInputSchema>;

/** A stored morpheme a part is spelled as. */
export interface SyntaxMorphemeForm {
  readonly form: string;
  readonly id: string;
  readonly kind: string;
}

/** One morpheme of a candidate, in word order. */
export interface SyntaxPart {
  /** The induced definition of the affix sense applied; null for a root. */
  readonly definition: null | string;
  readonly form: string;

  /** The definition of the dictionary sense that matched the description. */
  readonly gloss: string;
  readonly kind: MorphemeKind;

  /** Occurrences the affix has; null for a root. */
  readonly memberCount: null | number;

  /** Cosine similarity of the matched sense to the description. */
  readonly similarity: number;
}

/** A ranked candidate with its reading, ranked by fit times the reading's score. */
export interface SyntaxRanked extends RankedCandidate {
  readonly reading: SyntaxReading;
}

/** What a result takes from the stored reading it matches, or the unread defaults. */
export interface SyntaxReading {
  readonly breaksSpelling: boolean;
  readonly newSense: boolean;
  readonly partOfSpeechMatches: boolean | null;

  /** The reading's score; `UNREAD_SCORE` when none is stored. */
  readonly score: number;
  readonly wordId: null | string;
}

/** Why there is nothing to show. */
export type SyntaxReason =
  | "none-left"
  | "quota-exhausted"
  | ComposeReason
  | MorphemeMatchesReason;

/** What a request asks, parsed. */
export type SyntaxRequest = z.output<typeof syntaxInputSchema>;

/** The candidates found, or why there are none. */
export interface SyntaxResult {
  /** Candidates dropped because another word's meaning blocks them, by form. */
  readonly blocked: string[];
  readonly candidates: SyntaxCandidate[];

  /** Candidates composed and screened, before any were dropped. */
  readonly composed: number;
  readonly description: string;

  /** Candidates left to show before the limit. */
  readonly eligible: number;
  readonly includeDictionary: boolean;
  readonly language: string;

  /** Whether a meaning verdict exists for at least one composed candidate; a candidate with none was not checked. */
  readonly meaningJudged: boolean;

  /** The model that wrote commentary, null when none did. */
  readonly model: null | string;

  /** What was skipped and why, one line each. */
  readonly notes: string[];

  /** Whether a spent daily quota stopped a model step. */
  readonly quotaExhausted: boolean;

  /** Why there is nothing to show, null when there is. */
  readonly reason: null | SyntaxReason;

  /** Whether the limit left candidates out. */
  readonly truncated: boolean;
  readonly version: null | string;
}

/** How a candidate scored, each between 0 and 1. */
export interface SyntaxScores {
  /** Fit times score, which ranks. */
  readonly combined: number;

  /** How closely the parts' senses fit the description. */
  readonly fit: number;

  /** The stored reading's score; 0.5 when none is stored. */
  readonly score: number;
}

/** One stored reading of a form, and its parts key. */
export interface SyntaxStoredReading extends SyntaxReading {
  readonly form: string;
  readonly partsKey: string;
}
