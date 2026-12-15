import { Injectable } from "@nestjs/common";
import { MoreThanOrEqual } from "typeorm";

import {
  Pronunciation,
  pronunciationSource,
  Sense,
  Word,
} from "@codebase/sempientor-db";

import { ResumableLinesService } from "../../../resumable-lines/resumable-lines.service";
import { openLinesFile } from "../../../resumable-lines/resumable-lines.utilities";

import { EMPTY_SUMMARY } from "./ingestion.constants";
import { addSummaries, parseLexiconLine, sum } from "./ingestion.utilities";

import type {
  IngestionInput,
  IngestionSummary,
  LexiconPronunciation,
  LexiconWord,
} from "./ingestion.types";
import type { EntityManager } from "typeorm";

/**
 * Reads a lexicon stream of Wiktionary-derived entries into words, senses and
 * pronunciations, so it can resume. Words upsert on language, lemma, part of speech
 * and etymology number; when two entries share that key the later one wins.
 */
@Injectable()
export class IngestionService {
  // 🏗 Dependency Injection

  constructor(private readonly resumableLines: ResumableLinesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes one batch in the transaction that moves the checkpoint, then returns what it wrote. */
  private async commitBatch(
    lines: string[],
    manager: EntityManager,
  ): Promise<IngestionSummary> {
    const parsed = lines.map((line) => parseLexiconLine(line));
    const words = parsed.flatMap((line) =>
      line.kind === "word" ? [line.word] : [],
    );
    const count = (kind: string): number =>
      parsed.filter((line) => line.kind === kind).length;

    for (const word of words) {
      await this.writeWord(manager, word);
    }

    return {
      ...EMPTY_SUMMARY,
      entriesRead: words.length,
      linesRead: lines.length,
      malformed: count("malformed"),
      otherLanguage: count("other-language"),
      pronunciationsWritten: sum(
        words.map((word) => word.pronunciations.length),
      ),
      sensesWritten: sum(words.map((word) => word.senses.length)),
      wordsWritten: words.length,
    };
  }

  /** Upserts the entry's lexicon pronunciations and deletes the ones it no longer has. */
  private async writePronunciations(
    manager: EntityManager,
    wordId: string,
    pronunciations: LexiconPronunciation[],
  ): Promise<void> {
    const source = pronunciationSource.lexicon;
    const keyOf = ({ accent, ipa }: LexiconPronunciation): string =>
      JSON.stringify([accent, ipa]);
    const kept = new Set(
      pronunciations.map((pronunciation) => keyOf(pronunciation)),
    );

    if (pronunciations.length > 0) {
      await manager.upsert(
        Pronunciation,
        pronunciations.map(({ accent, ipa }) => ({
          accent,
          ipa,
          source,
          wordId,
        })),
        ["wordId", "source", "accent", "ipa"],
      );
    }

    // Scoped to the lexicon, so a backfilled pronunciation survives.
    const existing = await manager.findBy(Pronunciation, { source, wordId });
    const stale = existing.filter((row) => !kept.has(keyOf(row)));

    if (stale.length > 0) {
      await manager.delete(
        Pronunciation,
        stale.map(({ id }) => id),
      );
    }
  }

  /** Upserts the entry's senses by position and deletes the positions it no longer has. */
  private async writeSenses(
    manager: EntityManager,
    wordId: string,
    word: LexiconWord,
  ): Promise<void> {
    if (word.senses.length > 0) {
      await manager.upsert(
        Sense,
        word.senses.map(({ examples, gloss }, position) => ({
          examples,
          gloss,
          position,
          wordId,
        })),
        ["wordId", "position"],
      );
    }

    await manager.delete(Sense, {
      position: MoreThanOrEqual(word.senses.length),
      wordId,
    });
  }

  /** Upserts one entry with its senses and pronunciations, pruning what it dropped. */
  private async writeWord(
    manager: EntityManager,
    word: LexiconWord,
  ): Promise<void> {
    const { identifiers } = await manager.upsert(
      Word,
      {
        etymology: word.etymology,
        etymologyNumber: word.etymologyNumber,
        hyphenation: word.hyphenation,
        language: word.language,
        lemma: word.lemma,
        partOfSpeech: word.partOfSpeech,
      },
      ["language", "lemma", "partOfSpeech", "etymologyNumber"],
    );
    const wordId = identifiers[0]?.["id"] as string;

    await this.writeSenses(manager, wordId, word);
    await this.writePronunciations(manager, wordId, word.pronunciations);
  }

  // 🌎 Public Methods

  /** Reads `stream` after the committed lines, skipping blank, malformed and non-English ones. */
  async ingest({
    batchSize,
    identity,
    stream,
  }: IngestionInput): Promise<IngestionSummary> {
    const { batches, resumedFrom } = await this.resumableLines.read({
      batchSize,
      checkpoint: identity,
      commit: async (lines, manager) => this.commitBatch(lines, manager),
      stream,
    });

    return batches.reduce((total, batch) => addSummaries(total, batch), {
      ...EMPTY_SUMMARY,
      resumedFrom,
    });
  }

  /**
   * Ingests a local snapshot, named by its file name and size so another
   * download under the same name starts afresh.
   */
  async ingestFile(file: string): Promise<IngestionSummary> {
    const { identity, stream } = await openLinesFile(file);

    return this.ingest({ identity, stream });
  }
}
