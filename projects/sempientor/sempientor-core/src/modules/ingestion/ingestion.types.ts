// 🏷️ Types

import type { lexiconEntrySchema } from "./ingestion.constants";
import type { z } from "zod";

/** One lexicon stream and the name its checkpoint is kept under. */
export interface IngestionInput {
  /** Lines per transaction; defaults to the batch size constant. */
  readonly batchSize?: number;

  /** Names the stream, so a rerun finds its checkpoint; a new snapshot needs a new name. */
  readonly identity: string;

  /** The stream's bytes or text, split into lines by the service. */
  readonly stream: LexiconChunks;
}

/** What one run did; counts cover committed batches only. */
export interface IngestionSummary {
  /** Valid English entries mapped and written. */
  readonly entriesRead: number;

  /** Lines of the stream the run read after the resume point. */
  readonly linesRead: number;

  /** Lines that were not valid entries, skipped. */
  readonly malformed: number;

  /** Entries of another language, skipped. */
  readonly otherLanguage: number;

  /** Pronunciation rows upserted. */
  readonly pronunciationsWritten: number;

  /** Lines the committed batches of an earlier run already covered, skipped. */
  readonly resumedFrom: number;

  /** Sense rows upserted. */
  readonly sensesWritten: number;

  /** Word rows upserted. */
  readonly wordsWritten: number;
}

/** Text or bytes in order; the return and next types are fixed, as type coverage rejects the defaults. */
export type LexiconChunks = AsyncIterable<string | Uint8Array, void, undefined>;

/** An entry as the lexicon stream writes it, after validation. */
export type LexiconEntry = z.infer<typeof lexiconEntrySchema>;

/** One transcription of a word, ready to write. */
export interface LexiconPronunciation {
  readonly accent: string;
  readonly ipa: string;
}

/** One definition of a word, ready to write. */
export interface LexiconSense {
  readonly examples: string[];
  readonly gloss: string;
}

/** A valid English entry mapped onto the word, senses and pronunciations it writes. */
export interface LexiconWord {
  readonly etymology: null | string;
  readonly etymologyNumber: number;
  readonly hyphenation: null | string[];
  readonly language: string;
  readonly lemma: string;
  readonly partOfSpeech: string;
  readonly pronunciations: LexiconPronunciation[];
  readonly senses: LexiconSense[];
}

/** What one line of the stream turned out to be. */
export type ParsedLine =
  | { readonly kind: "blank" }
  | { readonly kind: "malformed" }
  | { readonly kind: "other-language" }
  | { readonly kind: "word"; readonly word: LexiconWord };
