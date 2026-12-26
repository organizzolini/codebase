import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BIPHONES_DELETE_SQL,
  BIPHONES_UPSERT_SQL,
  KEY_SEPARATOR,
  LEARN_LANGUAGE,
  learnPhonotacticsInputSchema,
  SEGMENTS_DELETE_SQL,
  SEGMENTS_UPSERT_SQL,
  SLOTS,
  TRANSCRIPTIONS_SQL,
} from "./learn-phonotactics.constants";
import { TranscriptionsService } from "./modules/transcriptions/transcriptions.service";

import type {
  BiphoneRow,
  LearnPhonotacticsInput,
  LearnPhonotacticsSummary,
  PhonotacticCounts,
  SegmentRow,
  Syllable,
  TranscriptionRow,
} from "./learn-phonotactics.types";
import type { SyllableSlot } from "@codebase/sempientor-db";
import type { EntityManager } from "typeorm";

/**
 * Learns English phonotactics from the stored pronunciations: how likely each
 * segment is at each position of a syllable, and how likely each segment is to
 * follow another. A run replaces the stored statistics with ones from the whole corpus.
 */
@Injectable()
export class LearnPhonotacticsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly transcriptionsService: TranscriptionsService,
  ) {}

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
    const counts = this.emptyCounts();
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
        const syllables = this.transcriptionsService.parseTranscription(ipa);

        if (syllables === undefined) {
          skipped += words;
        } else {
          this.tally(counts, syllables, words);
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

  /** Adds `amount` to the entry under `key`. */
  private increment(
    counts: Map<string, number>,
    key: string,
    amount: number,
  ): void {
    counts.set(key, (counts.get(key) ?? 0) + amount);
  }

  /** One slot's rows, each with its share of its position, in a stable order. */
  private segmentRows(
    slot: SyllableSlot,
    counts: ReadonlyMap<string, number>,
  ): SegmentRow[] {
    const entries = [...counts].map(([key, occurrences]) => {
      const [index = "", segment = ""] = key.split(KEY_SEPARATOR);

      return { occurrences, segment, slotIndex: Number(index) };
    });

    return this.withShares(entries, ({ slotIndex }) => slotIndex)
      .map((entry) => ({ ...entry, slot }))
      .toSorted(
        (a, b) =>
          a.slotIndex - b.slotIndex ||
          this.transcriptionsService.compareText(a.segment, b.segment),
      );
  }

  /** The entries, each with its share of the occurrences in its group. */
  private withShares<Entry extends { occurrences: number }>(
    entries: readonly Entry[],
    groupOf: (entry: Entry) => number | string,
  ): (Entry & { probability: number })[] {
    const groups = new Map<number | string, Entry[]>();

    for (const entry of entries) {
      const group = groupOf(entry);

      groups.set(group, [...(groups.get(group) ?? []), entry]);
    }

    return [...groups.values()].flatMap((members) => {
      const total = members.reduce(
        (sum, { occurrences }) => sum + occurrences,
        0,
      );

      return members.map((member) => ({
        ...member,
        probability: member.occurrences / total,
      }));
    });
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

  /** A counts accumulator holding nothing yet. */
  public emptyCounts(): PhonotacticCounts {
    return {
      biphones: new Map(),
      segments: { coda: new Map(), nucleus: new Map(), onset: new Map() },
    };
  }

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
      const { biphones, segments } = this.toRows(counts);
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

  /** Adds each syllable's positions and adjacent pairs to `counts`, `weight` times. */
  public tally(
    counts: PhonotacticCounts,
    syllables: readonly Syllable[],
    weight: number,
  ): void {
    for (const syllable of syllables) {
      const { pairs, segments } =
        this.transcriptionsService.syllableEvents(syllable);

      for (const { segment, slot, slotIndex } of segments) {
        this.increment(
          counts.segments[slot],
          `${slotIndex}${KEY_SEPARATOR}${segment}`,
          weight,
        );
      }

      for (const pair of pairs) {
        this.increment(counts.biphones, pair.join(KEY_SEPARATOR), weight);
      }
    }
  }

  /** Turns counts into rows, each with its share of its position or preceding segment. */
  public toRows(counts: PhonotacticCounts): {
    biphones: BiphoneRow[];
    segments: SegmentRow[];
  } {
    const biphoneEntries = [...counts.biphones].map(([key, occurrences]) => {
      const [preceding = "", following = ""] = key.split(KEY_SEPARATOR);

      return { following, occurrences, preceding };
    });

    return {
      biphones: this.withShares(
        biphoneEntries,
        ({ preceding }) => preceding,
      ).toSorted(
        (a, b) =>
          this.transcriptionsService.compareText(a.preceding, b.preceding) ||
          this.transcriptionsService.compareText(a.following, b.following),
      ),
      segments: SLOTS.flatMap((slot) =>
        this.segmentRows(slot, counts.segments[slot]),
      ),
    };
  }
}
