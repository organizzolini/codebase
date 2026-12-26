import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  KEY_SEPARATOR,
  LEARN_LANGUAGE,
  PAGE_SIZE,
  SYLLABLE_END,
  SYLLABLE_START,
} from "./modules/learn-phonotactics/learn-phonotactics.constants";
import { TranscriptionsService } from "./modules/learn-phonotactics/modules/transcriptions/transcriptions.service";
import { ScoreWordlikenessService } from "./modules/score-wordlikeness/score-wordlikeness.service";
import {
  OCCUPANTS_SQL,
  PAIRS_SQL,
  PHONOTACTIC_BATCH_SIZE,
  PHONOTACTIC_COUNTS_SQL,
  PHONOTACTIC_GAPS_SQL,
  PHONOTACTIC_PRUNE_SQL,
  PHONOTACTIC_SURVEY_KIND,
  PHONOTACTIC_SURVEY_SQL,
  SEGMENTS_SQL,
  SURVEY_MARKER,
  surveyPhonotacticInputSchema,
} from "./survey-phonotactic.constants";

import type { Syllable } from "./modules/learn-phonotactics/learn-phonotactics.types";
import type { WordlikenessModel } from "./modules/score-wordlikeness/score-wordlikeness.types";
import type {
  Inventory,
  OccupantRow,
  PhonotacticGapRow,
  PhonotacticRun,
  RankedGap,
  SequenceRanking,
  SlotBounds,
  SurveyPhonotacticInput,
  SurveyPhonotacticSummary,
} from "./survey-phonotactic.types";
import type { SyllableSlot } from "@codebase/sempientor-db";
import type { EntityManager } from "typeorm";

/**
 * Surveys the monosyllables English phonotactics allows: enumerates the
 * sequences the learned statistics permit, scores each for wordlikeness, and
 * records the highest scoring ones no attested word is pronounced as, with the words that are.
 */
@Injectable()
export class SurveyPhonotacticService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly scoreWordlikeness: ScoreWordlikenessService,
    private readonly transcriptionsService: TranscriptionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Writes gap rows in batches, relinks those whose word or score changed,
   * prunes the rest; returns how many it inserted.
   */
  private async insertGaps(
    manager: EntityManager,
    surveyId: string,
    rows: readonly PhonotacticGapRow[],
  ): Promise<number> {
    let created = 0;

    for (let start = 0; start < rows.length; start += PHONOTACTIC_BATCH_SIZE) {
      const batch = rows.slice(start, start + PHONOTACTIC_BATCH_SIZE);
      const written = await manager.query<{ inserted: boolean }[]>(
        PHONOTACTIC_GAPS_SQL,
        [
          surveyId,
          batch.map(({ form }) => form),
          batch.map(({ score }) => score),
          batch.map(({ wordId }) => wordId),
        ],
      );

      created += written.filter(({ inserted }) => inserted).length;
    }

    await manager.query(PHONOTACTIC_PRUNE_SQL, [
      surveyId,
      rows.map(({ form }) => form),
    ]);

    return created;
  }

  /** The entry under `key`, computed once. */
  private memoize<Value>(
    cache: Map<string, Value>,
    key: string,
    compute: () => Value,
  ): Value {
    const cached = cache.get(key);

    if (cached !== undefined) {
      return cached;
    }

    const value = compute();

    cache.set(key, value);

    return value;
  }

  /** Reads the segments and pairs the corpus shows at least `minimumCount` times. */
  private async readInventory(
    manager: EntityManager,
    minimumCount: number,
  ): Promise<Inventory> {
    const segments = await manager.query<
      { segment: string; slot: SyllableSlot; slotIndex: number }[]
    >(SEGMENTS_SQL, [minimumCount]);
    const pairs = await manager.query<
      { following: string; preceding: string }[]
    >(PAIRS_SQL, [minimumCount]);

    return this.buildInventory(segments, pairs);
  }

  /** Reads every English transcription a page at a time, keeping the words of the monosyllabic ones by form. */
  private async readOccupants(
    manager: EntityManager,
  ): Promise<{ occupants: Map<string, string[]>; skipped: number }> {
    const occupants = new Map<string, string[]>();
    let after = "";
    let skipped = 0;
    let page: OccupantRow[];

    do {
      page = await manager.query<OccupantRow[]>(OCCUPANTS_SQL, [
        LEARN_LANGUAGE,
        after,
        PAGE_SIZE,
      ]);
      skipped += this.groupOccupants(page, occupants);
      after = page.at(-1)?.ipa ?? after;
    } while (page.length === PAGE_SIZE);

    return { occupants, skipped };
  }

  /** Every run of shown segments, up to `maximum` long, that may follow `previous`, the empty run first. */
  private runs(request: {
    inventory: Inventory;
    maximum: number;
    previous: string;
    slot: SyllableSlot;
  }): PhonotacticRun[] {
    const { inventory, maximum, previous, slot } = request;
    const found: PhonotacticRun[] = [];

    /** Records the run, then extends it by each shown segment that may follow its last. */
    function grow(run: PhonotacticRun): void {
      found.push(run);

      if (run.segments.length === maximum) {
        return;
      }

      const key = [slot, run.segments.length].join(KEY_SEPARATOR);

      for (const segment of inventory.positions.get(key) ?? []) {
        if (inventory.pairs.has([run.last, segment].join(KEY_SEPARATOR))) {
          grow({ last: segment, segments: [...run.segments, segment] });
        }
      }
    }

    grow({ last: previous, segments: [] });

    return found;
  }

  // 🌎 Public Methods

  /** Indexes the rows the corpus shows often enough: the segments at each position and the pairs. */
  buildInventory(
    segments: readonly {
      segment: string;
      slot: SyllableSlot;
      slotIndex: number;
    }[],
    pairs: readonly { following: string; preceding: string }[],
  ): Inventory {
    const positions = new Map<string, string[]>();

    for (const { segment, slot, slotIndex } of segments) {
      const key = [slot, slotIndex].join(KEY_SEPARATOR);

      positions.set(key, [...(positions.get(key) ?? []), segment]);
    }

    for (const found of positions.values()) {
      found.sort((a, b) => this.transcriptionsService.compareText(a, b));
    }

    return {
      pairs: new Set(
        pairs.map(({ following, preceding }) =>
          [preceding, following].join(KEY_SEPARATOR),
        ),
      ),
      positions,
    };
  }

  /** Highest score first, then by form, so ties never depend on arrival order. */
  compareGaps(a: RankedGap, b: RankedGap): number {
    return (
      b.score - a.score ||
      this.transcriptionsService.compareText(a.form, b.form)
    );
  }

  /** Every monosyllable the inventory allows: each position holds a shown segment, and each adjacent pair, edges included, is shown. */
  *enumerateSyllables(
    inventory: Inventory,
    bounds: SlotBounds,
  ): Generator<Syllable> {
    const nuclei = new Map<string, PhonotacticRun[]>();
    const codas = new Map<string, PhonotacticRun[]>();

    for (const onset of this.runs({
      inventory,
      maximum: bounds.maximumOnset,
      previous: SYLLABLE_START,
      slot: "onset",
    })) {
      const nucleiAfter = this.memoize(nuclei, onset.last, () =>
        this.runs({
          inventory,
          maximum: bounds.maximumNucleus,
          previous: onset.last,
          slot: "nucleus",
        }).filter(({ segments }) => segments.length > 0),
      );

      for (const nucleus of nucleiAfter) {
        const codasAfter = this.memoize(codas, nucleus.last, () =>
          this.runs({
            inventory,
            maximum: bounds.maximumCoda,
            previous: nucleus.last,
            slot: "coda",
          }),
        );

        for (const coda of codasAfter) {
          if (
            inventory.pairs.has([coda.last, SYLLABLE_END].join(KEY_SEPARATOR))
          ) {
            yield {
              coda: coda.segments,
              nucleus: nucleus.segments,
              onset: onset.segments,
            };
          }
        }
      }
    }
  }

  /** The sequence as a slashed transcription without stress, the form a candidate carries. */
  formOf(syllable: Syllable): string {
    return `/${[...syllable.onset, ...syllable.nucleus, ...syllable.coda].join("")}/`;
  }

  /** Adds the words of each monosyllabic transcription to the entry under its form, and counts the transcriptions the parser rejects. */
  groupOccupants(
    rows: readonly OccupantRow[],
    occupants: Map<string, string[]>,
  ): number {
    let rejected = 0;

    for (const { ipa, wordIds } of rows) {
      const syllables = this.transcriptionsService.parseTranscription(ipa);
      const [only, ...rest] = syllables ?? [];

      if (syllables === undefined) {
        rejected += 1;
      } else if (only !== undefined && rest.length === 0) {
        const form = this.formOf(only);

        occupants.set(form, [...(occupants.get(form) ?? []), ...wordIds]);
      }
    }

    return rejected;
  }

  /** The one row a statement must return, or an error naming what was missing. */
  onlyRow<Row>(rows: readonly Row[], missing: string): Row {
    const [row] = rows;

    if (row === undefined) {
      throw new Error(missing);
    }

    return row;
  }

  /** Scores every enumerated sequence, and keeps the `limit` unattested ones that sound most English. */
  rankSequences(request: {
    bounds: SlotBounds;
    inventory: Inventory;
    limit: number;
    model: WordlikenessModel;
    occupied: ReadonlyMap<string, unknown>;
  }): SequenceRanking {
    const { bounds, inventory, limit, model, occupied } = request;
    const attested: RankedGap[] = [];
    let enumerated = 0;
    let gaps: RankedGap[] = [];
    let unattested = 0;

    for (const syllable of this.enumerateSyllables(inventory, bounds)) {
      const form = this.formOf(syllable);
      const { score, unseen } = this.scoreWordlikeness.scoreSyllables(model, [
        syllable,
      ]);

      enumerated += 1;

      if (occupied.has(form)) {
        attested.push({ form, score, unseen });
      } else {
        unattested += 1;
        gaps.push({ form, score, unseen });

        // Trimming at twice the cap keeps memory bounded while the order stays exact.
        if (gaps.length >= limit * 2) {
          gaps = gaps
            .toSorted((a0, a1) => this.compareGaps(a0, a1))
            .slice(0, limit);
        }
      }
    }

    return {
      attested,
      enumerated,
      gaps: gaps.toSorted((a0, a1) => this.compareGaps(a0, a1)).slice(0, limit),
      unattested,
    };
  }

  /** Records the attested monosyllables with their words and the most English unattested ones, up to the limit; scores are returned, not stored. */
  async surveyPhonotactic(
    input: SurveyPhonotacticInput = {},
  ): Promise<SurveyPhonotacticSummary> {
    const { limit, ...bounds } = surveyPhonotacticInputSchema.parse(input);
    const model = await this.scoreWordlikeness.loadModel();
    const parameters = { limit, ...bounds, survey: SURVEY_MARKER };

    return this.dataSource.transaction(async (manager) => {
      const inventory = await this.readInventory(manager, bounds.minimumCount);
      const { occupants, skipped } = await this.readOccupants(manager);
      const { attested, enumerated, gaps, unattested } = this.rankSequences({
        bounds,
        inventory,
        limit,
        model,
        occupied: occupants,
      });
      const { id: surveyId } = this.onlyRow(
        await manager.query<{ id: string }[]>(PHONOTACTIC_SURVEY_SQL, [
          PHONOTACTIC_SURVEY_KIND,
          JSON.stringify(parameters),
        ]),
        "The survey upsert returned no row",
      );
      const rows: PhonotacticGapRow[] = [
        ...attested.map(({ form, score }) => ({
          form,
          score,
          wordId: this.wordOf(occupants.get(form)),
        })),
        ...gaps.map(({ form, score }) => ({ form, score, wordId: null })),
      ];
      const created = await this.insertGaps(manager, surveyId, rows);
      const { gap, occupied } = this.onlyRow(
        await manager.query<{ gap: number; occupied: number }[]>(
          PHONOTACTIC_COUNTS_SQL,
          [surveyId],
        ),
        "The gap count returned no row",
      );

      return {
        coinagesCreated: created,
        coinagesExisting: rows.length - created,
        coinagesGap: gap,
        coinagesOccupied: occupied,
        gaps,
        occupantsSkipped: skipped,
        sequencesAttested: attested.length,
        sequencesEnumerated: enumerated,
        sequencesUnattested: unattested,
        surveyId,
        truncated: unattested > limit,
      };
    });
  }

  /** The word that carries a sound, the first by id so reruns agree, or null when none does. */
  wordOf(wordIds: readonly string[] | undefined): null | string {
    return wordIds?.toSorted()[0] ?? null;
  }
}
