// 🏷️ Types

import type { lexiconEntrySchema } from "./ingestion.constants";
import type { z } from "zod";

/** What `ingestFile` can be told besides the file. */
export interface IngestionOptions {
  /** Lines per transaction; defaults to the graph runs line batch size. */
  readonly batchSize?: number;
}

/** What one run did; counts cover committed batches only. */
export interface IngestionSummary {
  /** Valid English entries mapped and written. */
  readonly entriesRead: number;

  /** Lines of the file the run read after the resume point. */
  readonly linesRead: number;

  /** Lines that were not valid entries, skipped. */
  readonly malformed: number;

  /** Entries of another language, skipped. */
  readonly otherLanguage: number;

  /** Pronunciation rows upserted. */
  readonly pronunciationsWritten: number;

  /** Lines an earlier run of the same thread already covered, skipped. */
  readonly resumedFrom: number;

  /** Sense rows upserted. */
  readonly sensesWritten: number;

  /** Word rows upserted. */
  readonly wordsWritten: number;
}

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

/** An English entry mapped onto the rows it writes. */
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
