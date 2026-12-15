// 🏷️ Types

import type {
  MatchedAffix,
  MatchedRoot,
} from "../match-morphemes/match-morphemes.types";
import type { composeFromMatchesInputSchema } from "./compose-candidates-from-matches.constants";
import type { MorphemeKind } from "@codebase/sempientor-db";
import type { z } from "zod";

/** The description built from the parts and the senses nearest it. */
export interface CandidateMeaning {
  readonly description: string;

  /** Similarity of the nearest sense of a different word; null when none. */
  readonly nearestSimilarity: null | number;
  readonly neighbors: SimilarWordSense[];
}

/** One morpheme of a candidate, in word order. */
export interface CandidatePart {
  /** The induced sense the affix applies; null for a root. */
  readonly appliedSenseId: null | string;

  /** The induced definition of the affix sense applied; null for a root. */
  readonly definition: null | string;

  /** The morpheme's spelling, without hyphens. */
  readonly form: string;

  /** The definition of the dictionary sense that matched the description. */
  readonly gloss: string;

  /** Root, prefix or suffix. */
  readonly kind: MorphemeKind;

  /** The dictionary sense that matched the description. */
  readonly matchedSenseId: string;

  /** Occurrences the affix has; null for a root. */
  readonly memberCount: null | number;

  readonly morphemeId: string;

  /** The place in the word, from zero. */
  readonly position: number;

  /** Cosine similarity of the matched sense to the description. */
  readonly similarity: number;
}

/** What a composition was told, once checked and given its defaults. */
export type CheckedComposeFromMatchesInput = z.output<
  typeof composeFromMatchesInputSchema
>;

/** A candidate and its screening; the sound score is approximate. */
export interface ComposedCandidate {
  /** Occurrences the corpus shows of the form; null when absent. */
  readonly corpusOccurrences: null | number;

  /** Mean part similarity; affix entries can overstate it. */
  readonly fit: number;

  readonly flags: ScreeningFlags;
  readonly form: string;

  /** What a different word carries near it; null when not checked. */
  readonly meaning: CandidateMeaning | null;
  readonly occupants: Occupant[];
  readonly parts: CandidatePart[];
  readonly phonotactics: Phonotactics;

  /** The fewest occurrences realizing an affix sense it applies. */
  readonly productivity: number;

  /** Why it is flagged or not scored, in stage order. */
  readonly reasons: ScreeningReason[];
}

/** What composing and screening returned. */
export interface ComposedCandidates {
  /** Matched affixes with no sense to apply. */
  readonly affixesSkipped: number;

  /** Best fit first, ties by fewer parts then spelling. */
  readonly candidates: ComposedCandidate[];
  readonly counts: ScreeningCounts;

  /** Why there is no candidate; null when there is one. */
  readonly reason: ComposeReason | null;
}

/** What a composition may be told, the matches as read-only lists. */
export type ComposeFromMatchesInput = Omit<
  z.input<typeof composeFromMatchesInputSchema>,
  "affixes" | "roots"
> & {
  readonly affixes: readonly MatchedAffix[];
  readonly roots: readonly MatchedRoot[];
};

/** Why nothing was composed. */
export type ComposeReason = "no-affixes" | "no-composable" | "no-roots";

/** Names, per candidate, the neighbors carrying its meaning; undefined means unjudged. */
export type MeaningJudge = (
  candidates: readonly MeaningJudgeInput[],
) => Promise<readonly (readonly string[] | undefined)[]>;

/** What a judge is shown of a candidate. */
export interface MeaningJudgeInput {
  readonly description: string;
  readonly form: string;
  readonly neighbors: readonly SimilarWordSense[];
}

/** An attested word spelled as a candidate. */
export interface Occupant {
  readonly partOfSpeech: string;
  readonly wordId: string;
}

/** Real scorer over concatenated part pronunciations; join sound changes ignored. */
export interface Phonotactics {
  readonly score: null | number;
  readonly transcription: null | string;

  /** Segments and pairs the corpus never shows. */
  readonly unseen: null | number;
}

/** A candidate before screening. */
export interface RawCandidate {
  readonly fit: number;
  readonly form: string;
  readonly parts: CandidatePart[];
  readonly productivity: number;
}

/** How many candidates each stage left, in stage order. */
export interface ScreeningCounts {
  /** Left after form blocking. */
  readonly afterForm: number;

  /** Left after meaning blocking; equals the one before without a judge. */
  readonly afterMeaning: number;

  /** Left after form blocking and wordlikeness. */
  readonly afterPhonotactics: number;

  /** Candidates kept for screening. */
  readonly composed: number;

  /** Composed, before the cap. */
  readonly composedBeforeCap: number;

  /** Candidates whose meaning was checked. */
  readonly meaningChecked: number;
}

/** What each stage kept: null means not checked. */
export interface ScreeningFlags {
  /** A lexicon word or a corpus word is spelled as it. */
  readonly attested: boolean;

  /** It scores at or below the wordlikeness floor. */
  readonly belowFloor: boolean | null;

  /** The judge found a different word carries its meaning. */
  readonly blockedByMeaning: boolean | null;
}

/** Why a candidate is flagged or not scored. */
export type ScreeningReason =
  | "attested"
  | "below-floor"
  | "blocked-by-meaning"
  | "no-pronunciation";

/** A sense of an attested word near a candidate in meaning. */
export interface SimilarWordSense {
  readonly gloss: string;
  readonly lemma: string;
  readonly partOfSpeech: string;
  readonly senseId: string;
  readonly similarity: number;
}
