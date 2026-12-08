// 🏷️ Types

import type { LexiconChunks } from "../ingestion/ingestion.types";
import type { Pronunciation } from "@codebase/sempientor-db";

/** What one batch writes, and the counts it adds to the run's summary. */
export interface BackfillPlan {
  readonly counts: PronunciationBackfillSummary;
  readonly rows: Partial<Pronunciation>[];
}

/** A valid dictionary line: the word it spells and the IPA its phones convert to. */
export interface DictionaryEntry {
  /** The converted transcription, stress and syllable marks included. */
  readonly ipa: string;

  /** The word lowercased, with any `(2)` alternate suffix removed. */
  readonly key: string;
}

/** What one line of the dictionary turned out to be. */
export type ParsedDictionaryLine =
  | { readonly entry: DictionaryEntry; readonly kind: "entry" }
  | { readonly kind: "blank" }
  | { readonly kind: "malformed" };

/** One pronunciation dictionary stream and the name its checkpoint is kept under. */
export interface PronunciationBackfillInput {
  /** Lines per transaction; defaults to the batch size constant. */
  readonly batchSize?: number;

  /** Names the stream, so a rerun finds its checkpoint; a new snapshot needs a new name. */
  readonly identity: string;

  /** The dictionary's bytes or text, split into lines by the service. */
  readonly stream: LexiconChunks;
}

/** What one run did; counts cover committed batches only. */
export interface PronunciationBackfillSummary {
  /** Valid dictionary entries read, alternates included. */
  readonly entriesRead: number;

  /** Lines of the stream the run read after the resume point. */
  readonly linesRead: number;

  /** Lines that were not blank, not comments and not valid entries, skipped. */
  readonly malformed: number;

  /** Pronunciation rows upserted, once per word and transcription in a batch. */
  readonly pronunciationsWritten: number;

  /** Lines the committed batches of an earlier run already covered, skipped. */
  readonly resumedFrom: number;

  /** Matches left alone because the word already has a lexicon pronunciation. */
  readonly skippedLexicon: number;

  /** Entries whose spelling no English word has. */
  readonly unmatched: number;

  /** English word rows matched, counted once per entry that matched them. */
  readonly wordsMatched: number;
}

/** A syllable's stress mark, if any, and its phones as IPA. */
export interface Syllable {
  readonly ipa: string;
  readonly stress: string;
}
