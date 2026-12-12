// 🏷️ Types

import type { matchMorphemesInputSchema } from "./match-morphemes.constants";
import type { z } from "zod";

/** An affix morpheme and the dictionary sense of it nearest the description. */
export interface MatchedAffix {
  /** The spelling of the affix, without hyphens. */
  readonly form: string;

  /** The definition of the matching sense. */
  readonly gloss: string;

  /** Prefix, suffix, infix, interfix or circumfix. */
  readonly kind: string;

  /** Occurrences of the affix that induced senses place; its productivity. */
  readonly memberCount: number;

  /** The affix's morpheme id. */
  readonly morphemeId: string;

  /** The matching sense's id. */
  readonly senseId: string;

  /** Cosine similarity of the matching sense to the description. */
  readonly similarity: number;
}

/** A root morpheme and the sense of its word nearest the description. */
export interface MatchedRoot {
  /** The spelling of the root. */
  readonly form: string;

  /** The definition of the matching sense. */
  readonly gloss: string;

  /** The headword of the matching sense. */
  readonly lemma: string;

  /** The root's morpheme id. */
  readonly morphemeId: string;

  /** The part of speech of the matching sense's word. */
  readonly partOfSpeech: string;

  /** The matching sense's id. */
  readonly senseId: string;

  /** Cosine similarity of the matching sense to the description. */
  readonly similarity: number;

  /** The id of the word the matching sense belongs to. */
  readonly wordId: string;
}

/** What a match may be told; both counts default to ten. */
export type MatchMorphemesInput = z.input<typeof matchMorphemesInputSchema>;

/** The morphemes matching a description, best first. */
export interface MorphemeMatches {
  /** Matching affixes, best first, at most the affix count. */
  readonly affixes: readonly MatchedAffix[];

  /** Why both lists are empty; null when either holds a match. */
  readonly reason: MorphemeMatchesReason | null;

  /** Matching roots, best first, at most the root count. */
  readonly roots: readonly MatchedRoot[];
}

/** Why a match is empty: nothing embedded, or nothing near. */
export type MorphemeMatchesReason = "no-embeddings" | "no-matches";
