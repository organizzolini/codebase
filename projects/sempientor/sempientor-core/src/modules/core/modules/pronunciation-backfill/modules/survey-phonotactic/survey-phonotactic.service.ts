import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BATCH_SIZE,
  CANDIDATES_SQL,
  OCCUPANCY_COUNTS_SQL,
  SURVEY_MARKER,
} from "../../../../../compose-candidates/compose-candidates.constants";
import {
  KEY_SEPARATOR,
  LEARN_LANGUAGE,
  PAGE_SIZE,
  SYLLABLE_END,
  SYLLABLE_START,
} from "../learn-phonotactics/learn-phonotactics.constants";
import {
  compareText,
  parseTranscription,
} from "../learn-phonotactics/learn-phonotactics.utilities";
import { ScoreWordlikenessService } from "../score-wordlikeness/score-wordlikeness.service";
import { scoreSyllables } from "../score-wordlikeness/score-wordlikeness.utilities";

import {
  OCCUPANTS_SQL,
  PAIRS_SQL,
  PHONOTACTIC_OCCUPANCIES_SQL,
  PHONOTACTIC_SURVEY_KIND,
  PHONOTACTIC_SURVEY_SQL,
  SEGMENTS_SQL,
  surveyPhonotacticInputSchema,
} from "./survey-phonotactic.constants";

import type { Syllable } from "../learn-phonotactics/learn-phonotactics.types";
import type { WordlikenessModel } from "../score-wordlikeness/score-wordlikeness.types";
import type {
  Inventory,
  OccupantRow,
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
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many of the survey's candidates are gaps and how many are occupied. */
  private async countOccupancies(
    manager: EntityManager,
    surveyId: string,
  ): Promise<{ gap: number; occupied: number }> {
    return this.onlyRow(
      await manager.query<{ gap: number; occupied: number }[]>(
        OCCUPANCY_COUNTS_SQL,
        [surveyId],
      ),
      "The occupancy count returned no row",
    );
  }

  /** Adds the forms the survey lacks, in batches, and returns how many it added. */
  private async insertForms(
    manager: EntityManager,
    surveyId: string,
    forms: readonly string[],
  ): Promise<number> {
    let created = 0;

    for (let start = 0; start < forms.length; start += BATCH_SIZE) {
      const added = await manager.query<{ id: string }[]>(CANDIDATES_SQL, [
        surveyId,
        forms.slice(start, start + BATCH_SIZE),
      ]);

      created += added.length;
    }

    return created;
  }

  /** Links the forms to the words pronounced as them, in batches, and returns how many links it added. */
  private async linkOccupants(
    manager: EntityManager,
    surveyId: string,
    links: readonly [form: string, wordId: string][],
  ): Promise<number> {
    let created = 0;

    for (let start = 0; start < links.length; start += BATCH_SIZE) {
      const batch = links.slice(start, start + BATCH_SIZE);
      const added = await manager.query<{ id: string }[]>(
        PHONOTACTIC_OCCUPANCIES_SQL,
        [
          surveyId,
          batch.map(([form]) => form),
          batch.map(([, wordId]) => wordId),
        ],
      );

      created += added.length;
    }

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

  /** The form and word of each occupant of an attested form. */
  private occupantLinks(
    occupants: ReadonlyMap<string, readonly string[]>,
    attested: readonly string[],
  ): [form: string, wordId: string][] {
    const wanted = new Set(attested);

    return [...occupants]
      .filter(([form]) => wanted.has(form))
      .flatMap(([form, wordIds]) =>
        wordIds.map((wordId): [string, string] => [form, wordId]),
      );
  }

  /** The id of the survey for the parameters, created once. */
  private async openSurvey(
    manager: EntityManager,
    parameters: object,
  ): Promise<string> {
    const { id } = this.onlyRow(
      await manager.query<{ id: string }[]>(PHONOTACTIC_SURVEY_SQL, [
        PHONOTACTIC_SURVEY_KIND,
        JSON.stringify(parameters),
      ]),
      "The survey upsert returned no row",
    );

    return id;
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

  /** Adds the forms and the links to their words, and returns how many of each it added. */
  private async recordForms(
    manager: EntityManager,
    surveyId: string,
    records: {
      forms: readonly string[];
      links: readonly [form: string, wordId: string][];
    },
  ): Promise<{ created: number; occupanciesCreated: number }> {
    return {
      created: await this.insertForms(manager, surveyId, records.forms),
      occupanciesCreated: await this.linkOccupants(
        manager,
        surveyId,
        records.links,
      ),
    };
  }

  // 🌎 Public Methods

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
      found.sort(compareText);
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
    return b.score - a.score || compareText(a.form, b.form);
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
      const syllables = parseTranscription(ipa);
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

  /** Scores the unattested sequences and keeps the `limit` that sound most English. */
  rankSequences(request: {
    bounds: SlotBounds;
    inventory: Inventory;
    limit: number;
    model: WordlikenessModel;
    occupied: ReadonlyMap<string, unknown>;
  }): SequenceRanking {
    const { bounds, inventory, limit, model, occupied } = request;
    const attested: string[] = [];
    let enumerated = 0;
    let gaps: RankedGap[] = [];
    let unattested = 0;

    for (const syllable of this.enumerateSyllables(inventory, bounds)) {
      const form = this.formOf(syllable);

      enumerated += 1;

      if (occupied.has(form)) {
        attested.push(form);
      } else {
        const { score, unseen } = scoreSyllables(model, [syllable]);

        unattested += 1;
        gaps.push({ form, score, unseen });

        // Trimming at twice the cap keeps memory bounded while the order stays exact.
        if (gaps.length >= limit * 2) {
          gaps = gaps
            .toSorted((a, b) => this.compareGaps(a, b))
            .slice(0, limit);
        }
      }
    }

    return {
      attested,
      enumerated,
      gaps: gaps.toSorted((a, b) => this.compareGaps(a, b)).slice(0, limit),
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
      const surveyId = await this.openSurvey(manager, parameters);
      const forms = [...attested, ...gaps.map(({ form }) => form)];
      const { created, occupanciesCreated } = await this.recordForms(
        manager,
        surveyId,
        { forms, links: this.occupantLinks(occupants, attested) },
      );
      const { gap, occupied } = await this.countOccupancies(manager, surveyId);

      return {
        candidatesCreated: created,
        candidatesExisting: forms.length - created,
        candidatesGap: gap,
        candidatesOccupied: occupied,
        gaps,
        occupanciesCreated,
        occupantsSkipped: skipped,
        sequencesAttested: attested.length,
        sequencesEnumerated: enumerated,
        sequencesUnattested: unattested,
        surveyId,
        truncated: unattested > limit,
      };
    });
  }
}
