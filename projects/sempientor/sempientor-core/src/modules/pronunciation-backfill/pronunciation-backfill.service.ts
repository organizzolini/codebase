import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { In } from "typeorm";

import {
  DataSource,
  IngestionCheckpoint,
  Pronunciation,
  pronunciationSource,
  Word,
} from "@codebase/sempientor-db";

import { LEXICON_LANGUAGE } from "../ingestion/ingestion.constants";
import { splitLines } from "../ingestion/ingestion.utilities";

import {
  BACKFILL_BATCH_SIZE,
  BACKFILL_CHECKPOINT_PREFIX,
  EMPTY_BACKFILL_SUMMARY,
} from "./pronunciation-backfill.constants";
import {
  addBackfillSummaries,
  parseDictionaryLine,
  planBackfill,
} from "./pronunciation-backfill.utilities";

import type {
  DictionaryEntry,
  PronunciationBackfillInput,
  PronunciationBackfillSummary,
} from "./pronunciation-backfill.types";
import type { EntityManager } from "typeorm";

/**
 * Fills in the pronunciations the lexicon lacks from a pronunciation dictionary
 * stream (the CMU Pronouncing Dictionary), a batch of lines per transaction that also moves the
 * stream's checkpoint, so an interrupted run resumes and a finished one is a no-op.
 *
 * An entry matches every English word row whose lemma equals its spelling,
 * ignoring case, because the dictionary knows nothing of part of speech or
 * etymology. A matched row that already has a lexicon pronunciation is left
 * alone; the others gain one `pronunciation-dictionary` row per entry.
 */
@Injectable()
export class PronunciationBackfillService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes one batch and its checkpoint in a transaction, then returns what the batch did. */
  private async commitBatch(
    checkpoint: string,
    lines: string[],
    committedLines: number,
  ): Promise<PronunciationBackfillSummary> {
    const parsed = lines.map((line) => parseDictionaryLine(line));
    const entries = parsed.flatMap((line) =>
      line.kind === "entry" ? [line.entry] : [],
    );
    const counts = await this.dataSource.transaction(async (manager) => {
      const written = await this.writeEntries(manager, entries);

      await manager.upsert(
        IngestionCheckpoint,
        { committedLines, source: checkpoint },
        ["source"],
      );

      return written;
    });

    return {
      ...counts,
      entriesRead: entries.length,
      linesRead: lines.length,
      malformed: parsed.filter((line) => line.kind === "malformed").length,
    };
  }

  /** The lines of `checkpoint`'s stream that earlier runs committed. */
  private async committedLines(checkpoint: string): Promise<number> {
    const row = await this.dataSource
      .getRepository(IngestionCheckpoint)
      .findOneBy({ source: checkpoint });

    return row?.committedLines ?? 0;
  }

  /** Which of `wordIds` already have a lexicon pronunciation. */
  private async findLexiconWordIds(
    manager: EntityManager,
    wordIds: string[],
  ): Promise<Set<string>> {
    const rows =
      wordIds.length === 0
        ? []
        : await manager.findBy(Pronunciation, {
            source: pronunciationSource.lexicon,
            wordId: In(wordIds),
          });

    return new Set(rows.map(({ wordId }) => wordId));
  }

  /** The ids of the English word rows spelled as any of `keys`, ignoring case, by lowercase lemma. */
  private async findWordIds(
    manager: EntityManager,
    keys: string[],
  ): Promise<Map<string, string[]>> {
    const words =
      keys.length === 0
        ? []
        : await manager
            .createQueryBuilder(Word, "word")
            .where("word.language = :language", { language: LEXICON_LANGUAGE })
            .andWhere("lower(word.lemma) IN (:...keys)", { keys })
            .getMany();
    const byKey = new Map<string, string[]>();

    for (const { id, lemma } of words) {
      byKey.set(lemma.toLowerCase(), [
        ...(byKey.get(lemma.toLowerCase()) ?? []),
        id,
      ]);
    }

    return byKey;
  }

  /** Matches the batch's entries to words and upserts the missing pronunciations. */
  private async writeEntries(
    manager: EntityManager,
    entries: DictionaryEntry[],
  ): Promise<PronunciationBackfillSummary> {
    const wordIds = await this.findWordIds(manager, [
      ...new Set(entries.map(({ key }) => key)),
    ]);
    const withLexicon = await this.findLexiconWordIds(
      manager,
      [...wordIds.values()].flat(),
    );
    const { counts, rows } = planBackfill(entries, wordIds, withLexicon);

    if (rows.length > 0) {
      await manager.upsert(Pronunciation, rows, [
        "wordId",
        "source",
        "accent",
        "ipa",
      ]);
    }

    return counts;
  }

  // 🌎 Public Methods

  /**
   * Reads `stream` after the lines a previous run committed, skipping blank
   * lines and `;;;` comments and counting lines that are not entries. Commits
   * every `batchSize` lines and the remainder; a stream error leaves the last
   * commit as the resume point.
   */
  async backfill({
    batchSize = BACKFILL_BATCH_SIZE,
    identity,
    stream,
  }: PronunciationBackfillInput): Promise<PronunciationBackfillSummary> {
    const checkpoint = `${BACKFILL_CHECKPOINT_PREFIX}${identity}`;
    const resumedFrom = await this.committedLines(checkpoint);
    let total: PronunciationBackfillSummary = {
      ...EMPTY_BACKFILL_SUMMARY,
      resumedFrom,
    };
    let batch: string[] = [];
    let lineNumber = 0;

    const flush = async (): Promise<void> => {
      total = addBackfillSummaries(
        total,
        await this.commitBatch(checkpoint, batch, lineNumber),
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
   * Backfills from a local dictionary file, named by its file name and size
   * so another download under the same name starts afresh.
   */
  async backfillFile(file: string): Promise<PronunciationBackfillSummary> {
    const { size } = await stat(file);

    return this.backfill({
      identity: `${path.basename(file)}:${size}`,
      stream: createReadStream(file),
    });
  }
}
