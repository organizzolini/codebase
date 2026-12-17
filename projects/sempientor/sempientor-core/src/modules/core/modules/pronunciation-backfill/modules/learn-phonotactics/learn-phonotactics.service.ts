import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BIPHONES_DELETE_SQL,
  BIPHONES_UPSERT_SQL,
  LEARN_LANGUAGE,
  learnPhonotacticsInputSchema,
  SEGMENTS_DELETE_SQL,
  SEGMENTS_UPSERT_SQL,
  TRANSCRIPTIONS_SQL,
} from "./learn-phonotactics.constants";
import {
  emptyCounts,
  parseTranscription,
  tally,
  toRows,
} from "./learn-phonotactics.utilities";

import type {
  BiphoneRow,
  LearnPhonotacticsInput,
  LearnPhonotacticsSummary,
  PhonotacticCounts,
  SegmentRow,
  TranscriptionRow,
} from "./learn-phonotactics.types";
import type { EntityManager } from "typeorm";

/**
 * Learns English phonotactics from the stored pronunciations: how likely each
 * segment is at each position of a syllable, and how likely each segment is to
 * follow another. A run replaces the stored statistics with ones from the whole corpus.
 */
@Injectable()
export class LearnPhonotacticsService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads every phonemic transcription a page at a time and counts what it shows. */
  private async countCorpus(
    manager: EntityManager,
    pageSize: number,
  ): Promise<{
    counts: PhonotacticCounts;
    learned: number;
    skipped: number;
  }> {
    const counts = emptyCounts();
    let learned = 0;
    let skipped = 0;
    let after = "";
    let page: TranscriptionRow[];

    do {
      page = await manager.query<TranscriptionRow[]>(TRANSCRIPTIONS_SQL, [
        LEARN_LANGUAGE,
        after,
        pageSize,
      ]);

      for (const { ipa, words } of page) {
        const syllables = parseTranscription(ipa);

        if (syllables === undefined) {
          skipped += words;
        } else {
          tally(counts, syllables, words);
          learned += words;
        }
      }

      after = page.at(-1)?.ipa ?? after;
    } while (page.length === pageSize);

    return { counts, learned, skipped };
  }

  /** Runs a statement that selects how many rows it changed. */
  private async countRows(
    manager: EntityManager,
    sql: string,
    parameters: unknown[],
  ): Promise<number> {
    const [row] = await manager.query<{ count: number }[]>(sql, parameters);

    if (row === undefined) {
      throw new Error("A counting statement returned no row");
    }

    return row.count;
  }

  /** Writes the biphone rows and removes the stale ones, returning how many rows changed. */
  private async writeBiphones(
    manager: EntityManager,
    rows: readonly BiphoneRow[],
  ): Promise<number> {
    const preceding = rows.map((row) => row.preceding);
    const following = rows.map((row) => row.following);
    const written = await this.countRows(manager, BIPHONES_UPSERT_SQL, [
      preceding,
      following,
      rows.map((row) => row.occurrences),
      rows.map((row) => row.probability),
    ]);
    const removed = await this.countRows(manager, BIPHONES_DELETE_SQL, [
      preceding,
      following,
    ]);

    return written + removed;
  }

  /** Writes the segment rows and removes the stale ones, returning how many rows changed. */
  private async writeSegments(
    manager: EntityManager,
    rows: readonly SegmentRow[],
  ): Promise<number> {
    const slots = rows.map((row) => row.slot);
    const indexes = rows.map((row) => row.slotIndex);
    const segments = rows.map((row) => row.segment);
    const written = await this.countRows(manager, SEGMENTS_UPSERT_SQL, [
      slots,
      indexes,
      segments,
      rows.map((row) => row.occurrences),
      rows.map((row) => row.probability),
    ]);
    const removed = await this.countRows(manager, SEGMENTS_DELETE_SQL, [
      slots,
      indexes,
      segments,
    ]);

    return written + removed;
  }

  // 🌎 Public Methods

  /** Learns segment and biphone probabilities from every phonemic transcription, in one snapshot and one transaction. */
  async learnPhonotactics(
    input: LearnPhonotacticsInput = {},
  ): Promise<LearnPhonotacticsSummary> {
    const { pageSize } = learnPhonotacticsInputSchema.parse(input);

    return this.dataSource.transaction("REPEATABLE READ", async (manager) => {
      const { counts, learned, skipped } = await this.countCorpus(
        manager,
        pageSize,
      );
      const { biphones, segments } = toRows(counts);
      const changedSegments = await this.writeSegments(manager, segments);
      const changedBiphones = await this.writeBiphones(manager, biphones);

      return {
        biphones: biphones.length,
        rowsChanged: changedSegments + changedBiphones,
        segments: segments.length,
        wordTranscriptionsLearned: learned,
        wordTranscriptionsSkipped: skipped,
      };
    });
  }
}
