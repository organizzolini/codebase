import { Injectable } from "@nestjs/common";
import { In } from "typeorm";

import {
  DataSource,
  Pronunciation,
  pronunciationSource,
  Word,
} from "@codebase/sempientor-db";

import { GraphRunsService } from "../graph-runs/graph-runs.service";

import {
  BACKFILL_LANGUAGE,
  EMPTY_BACKFILL_SUMMARY,
} from "./pronunciation-backfill.constants";
import {
  addBackfillSummaries,
  parseDictionaryLine,
  planBackfill,
} from "./pronunciation-backfill.utilities";

import type {
  DictionaryEntry,
  PronunciationBackfillOptions,
  PronunciationBackfillSummary,
} from "./pronunciation-backfill.types";
import type { EntityManager } from "typeorm";

/**
 * Fills in the pronunciations the lexicon lacks from a pronunciation
 * dictionary file, a batch per graph checkpoint so it resumes by byte offset. An
 * entry matches every English word row of that lemma, ignoring case; rows with
 * a lexicon pronunciation are left alone, the others gain one
 * `pronunciation-dictionary` row per entry.
 */
@Injectable()
export class PronunciationBackfillService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes one batch, then returns what it did. */
  private async commitBatch(
    lines: string[],
    manager: EntityManager,
  ): Promise<PronunciationBackfillSummary> {
    const parsed = lines.map((line) => parseDictionaryLine(line));
    const entries = parsed.flatMap((line) =>
      line.kind === "entry" ? [line.entry] : [],
    );
    const counts = await this.writeEntries(manager, entries);

    return {
      ...counts,
      entriesRead: entries.length,
      linesRead: lines.length,
      malformed: parsed.filter((line) => line.kind === "malformed").length,
    };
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
            .where("word.language = :language", { language: BACKFILL_LANGUAGE })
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
   * Backfills from a local dictionary file after the lines an earlier
   * run saved, skipping comments and counting malformed lines. The thread
   * is named by the file's name and size, so another download under the same
   * name starts afresh.
   */
  async backfillFile(
    file: string,
    { batchSize }: PronunciationBackfillOptions = {},
  ): Promise<PronunciationBackfillSummary> {
    const { results, resumedFrom } = await this.graphRuns.runFile({
      batchSize,
      command: "backfill-pronunciations",
      commit: async (lines) =>
        this.dataSource.transaction(async (manager) =>
          this.commitBatch(lines, manager),
        ),
      file,
    });

    return results.reduce(
      (total, batch) => addBackfillSummaries(total, batch),
      { ...EMPTY_BACKFILL_SUMMARY, resumedFrom },
    );
  }
}
