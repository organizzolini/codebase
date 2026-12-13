// 🏷️ Types

import type { morphemizeEntrySchema } from "./morphemize.constants";
import type { MorphemeKind } from "@codebase/sempientor-db";
import type { z } from "zod";

/** One reading of how a word decomposes. */
export type Decomposition = Piece[];

/** An entry as the stream writes it, after validation. */
export type MorphemizeEntry = z.infer<typeof morphemizeEntrySchema>;

/** What `morphemizeFile` can be told besides the file. */
export interface MorphemizeOptions {
  /** Lines per transaction; defaults to the graph runs line batch size. */
  readonly batchSize?: number;
}

/** What one run did; counts cover committed batches only. */
export interface MorphemizeSummary {
  /** Words recorded with at least one decomposition. */
  readonly decomposed: number;

  /** Valid English entries read. */
  readonly entriesRead: number;

  /** Lines of the file the run read after the resume point. */
  readonly linesRead: number;

  /** Lines that were not valid entries, skipped. */
  readonly malformed: number;

  /** Morphemization rows upserted, one per reading. */
  readonly morphemizationsWritten: number;

  /** Entries of another language, skipped. */
  readonly otherLanguage: number;

  /** Part rows upserted. */
  readonly partsWritten: number;

  /** Lines an earlier run of the same thread already covered, skipped. */
  readonly resumedFrom: number;

  /** Entries no ingested word row matches, skipped. */
  readonly unmatched: number;

  /** Words recorded as unmorphemized. */
  readonly unmorphemized: number;
}

/** An English entry with the decompositions its templates state. */
export interface MorphemizeWord {
  readonly decompositions: Decomposition[];
  readonly etymologyNumber: number;
  readonly language: string;
  readonly lemma: string;
  readonly partOfSpeech: string;
}

/** What one line of the stream turned out to be. */
export type ParsedMorphemizeLine =
  | { readonly kind: "blank" }
  | { readonly kind: "malformed" }
  | { readonly kind: "other-language" }
  | { readonly kind: "word"; readonly word: MorphemizeWord };

/** The affix or the morpheme a piece fills, never both. */
export interface PartReference {
  readonly affixId: null | string;
  readonly rootId: null | string;
}

/** One morpheme as a template states it, in word order. */
export interface Piece {
  readonly form: string;
  readonly kind: MorphemeKind;
}

/** One reading of a word, ready to write. */
export interface Reading {
  readonly alternative: number;
  readonly decomposition: Decomposition;
  readonly language: string;
  readonly wordId: string;
}

/** A decomposition template with its shorthand resolved. */
export interface ResolvedTemplate {
  readonly arguments: string[];
  readonly language: string;
  readonly shape: string;
}

/** An argument of a template with its place among them. */
export interface Slot {
  readonly argument: string;
  readonly index: number;
  readonly last: number;
}

/** One split of a word: its morphemes' form ids in word order. */
export interface WordSplit {
  readonly morphemeIds: string[];
  readonly split: number;
  readonly wordId: string;
}

/** A piece as written: its part, and the morpheme form it is also a form of. */
export interface WrittenPiece extends PartReference {
  readonly morphemeId: string;
}
