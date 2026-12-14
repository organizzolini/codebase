import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BATCH_SIZE,
  SURVEY_MARKER,
} from "../../../../../cluster-affix-senses/modules/compose-candidates/compose-candidates.constants";
import {
  LEARN_LANGUAGE,
  PAGE_SIZE,
} from "../../../learn-phonotactics/learn-phonotactics.constants";
import { ScoreWordlikenessService } from "../../score-wordlikeness.service";

import {
  OCCUPANTS_SQL,
  PAIRS_SQL,
  PHONOTACTIC_COUNTS_SQL,
  PHONOTACTIC_GAPS_SQL,
  PHONOTACTIC_PRUNE_SQL,
  PHONOTACTIC_SURVEY_KIND,
  PHONOTACTIC_SURVEY_SQL,
  SEGMENTS_SQL,
  surveyPhonotacticInputSchema,
} from "./survey-phonotactic.constants";
import {
  buildInventory,
  groupOccupants,
  onlyRow,
  rankSequences,
  wordOf,
} from "./survey-phonotactic.utilities";

import type {
  Inventory,
  OccupantRow,
  PhonotacticGapRow,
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

  /** Writes the gap rows in batches, relinks any whose word or score changed, prunes the rest of the survey's, and returns how many rows it inserted. */
  private async insertGaps(
    manager: EntityManager,
    surveyId: string,
    rows: readonly PhonotacticGapRow[],
  ): Promise<number> {
    let created = 0;

    for (let start = 0; start < rows.length; start += BATCH_SIZE) {
      const batch = rows.slice(start, start + BATCH_SIZE);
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

    return buildInventory(segments, pairs);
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
      skipped += groupOccupants(page, occupants);
      after = page.at(-1)?.ipa ?? after;
    } while (page.length === PAGE_SIZE);

    return { occupants, skipped };
  }

  // 🌎 Public Methods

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
      const { attested, enumerated, gaps, unattested } = rankSequences({
        bounds,
        inventory,
        limit,
        model,
        occupied: occupants,
      });
      const { id: surveyId } = onlyRow(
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
          wordId: wordOf(occupants.get(form)),
        })),
        ...gaps.map(({ form, score }) => ({ form, score, wordId: null })),
      ];
      const created = await this.insertGaps(manager, surveyId, rows);
      const { gap, occupied } = onlyRow(
        await manager.query<{ gap: number; occupied: number }[]>(
          PHONOTACTIC_COUNTS_SQL,
          [surveyId],
        ),
        "The gap count returned no row",
      );

      return {
        candidatesCreated: created,
        candidatesExisting: rows.length - created,
        candidatesGap: gap,
        candidatesOccupied: occupied,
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
}
