import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { MoreThanOrEqual } from "typeorm";

import {
  DataSource,
  IngestionCheckpoint,
  Pronunciation,
  pronunciationSource,
  Sense,
  Word,
} from "@codebase/sempientor-db";

import { EMPTY_SUMMARY, INGESTION_BATCH_SIZE } from "./ingestion.constants";
import {
  addSummaries,
  parseLexiconLine,
  splitLines,
  sum,
} from "./ingestion.utilities";

import type {
  IngestionInput,
  IngestionSummary,
  LexiconPronunciation,
  LexiconWord,
} from "./ingestion.types";
import type { EntityManager } from "typeorm";

/**
 * Reads a lexicon stream of Wiktionary-derived entries into words, senses and
 * pronunciations, a batch of lines per transaction. The transaction also moves
 * the stream's checkpoint, so an interrupted run resumes after its last
 * committed batch and a finished stream is not read twice.
 *
 * Words upsert on language, lemma, part of speech and etymology number; when
 * two entries share that key the later one wins.
 */
@Injectable()
export class IngestionService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Writes one batch and its checkpoint in a transaction, then returns what
   * the batch wrote, so a rolled-back batch is never counted.
   */
  private async commitBatch(
    identity: string,
    lines: string[],
    committedLines: number,
  ): Promise<IngestionSummary> {
    const parsed = lines.map((line) => parseLexiconLine(line));
    const words = parsed.flatMap((line) =>
      line.kind === "word" ? [line.word] : [],
    );
    const count = (kind: string): number =>
      parsed.filter((line) => line.kind === kind).length;

    await this.dataSource.transaction(async (manager) => {
      for (const word of words) {
        await this.writeWord(manager, word);
      }

      await manager.upsert(
        IngestionCheckpoint,
        { committedLines, source: identity },
        ["source"],
      );
    });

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

  /** The lines of `identity`'s stream that earlier runs committed. */
  private async committedLines(identity: string): Promise<number> {
    const checkpoint = await this.dataSource
      .getRepository(IngestionCheckpoint)
      .findOneBy({ source: identity });

    return checkpoint?.committedLines ?? 0;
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

  /**
   * Reads `stream` after the lines a previous run committed, skipping lines
   * that are blank, malformed or not English. Commits every `batchSize` lines
   * and the remainder; a stream error leaves the last commit as the resume point.
   */
  async ingest({
    batchSize = INGESTION_BATCH_SIZE,
    identity,
    stream,
  }: IngestionInput): Promise<IngestionSummary> {
    const resumedFrom = await this.committedLines(identity);
    let total: IngestionSummary = { ...EMPTY_SUMMARY, resumedFrom };
    let batch: string[] = [];
    let lineNumber = 0;

    const flush = async (): Promise<void> => {
      total = addSummaries(
        total,
        await this.commitBatch(identity, batch, lineNumber),
      );
      batch = [];
    };

    for await (const line of splitLines(stream)) {
      lineNumber += 1;

      if (lineNumber > resumedFrom) {
        batch.push(line);
      }

      if (batch.length >= batchSize) {
        await flush();
      }
    }

    if (batch.length > 0) {
      await flush();
    }

    return total;
  }

  /**
   * Ingests a local snapshot, named by its file name and size so another
   * download under the same name starts afresh.
   */
  async ingestFile(file: string): Promise<IngestionSummary> {
    const { size } = await stat(file);

    return this.ingest({
      identity: `${path.basename(file)}:${size}`,
      stream: createReadStream(file),
    });
  }
}
