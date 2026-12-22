import { Inject, Injectable } from "@nestjs/common";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { EMBED_BATCH_SIZE, MODEL } from "../../../model/model.constants";
import { SEMANTIC_SURVEY_MARKER } from "../../../similar-senses/modules/survey-semantic/survey-semantic.constants";
import { SURVEY_MARKER } from "../../../survey-phonotactic/survey-phonotactic.constants";

import {
  ASSAY_PHASES,
  assaySurveyInputSchema,
  PHASES_PER_COINAGE,
  SURVEY_MARKER_SQL,
} from "./assay-survey.constants";
import { AssayPhasesService } from "./modules/assay-phases/assay-phases.service";

import type { Model } from "../../../model/model.types";
import type {
  AssayContext,
  AssayState,
  AssaySurveyInput,
  AssaySurveySummary,
  Tally,
} from "./assay-survey.types";
import type { BatchResult } from "@codebase/inference";

/**
 * Fills a survey's meaning columns a wave at a time: picks each affix sense's
 * next best coinages, embeds their gloss, places them at the nearest word,
 * then has the model judge them. One budget spans the phases, and a rerun
 * resumes where it stopped.
 */
@Injectable()
export class AssaySurveyService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
    private readonly blockMeaning: AssayPhasesService,
    @Inject(MODEL) private readonly model: Model,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Embeds the next readings, or moves to the nearest phase when none is left. */
  private async embedBatch(
    state: AssayState,
    { tally }: AssayContext,
  ): Promise<BatchResult<AssayState>> {
    const count = await this.blockMeaning.embedGlosses(
      state.wave,
      Math.min(EMBED_BATCH_SIZE, this.remainingOf(state)),
    );

    tally.embedded += count;
    tally.embedRequests += count > 0 ? 1 : 0;

    return count === 0
      ? this.advance(state)
      : { cursor: null, processed: state.processed + count };
  }

  /** Judges the wave's next coinages in one request, or moves to the next wave when none is left. */
  private async judgeBatch(
    state: AssayState,
    { judgeBatchSize, surveyId, tally }: AssayContext,
  ): Promise<BatchResult<AssayState>> {
    const batch = await this.blockMeaning.judgeReadings(
      { surveyId, wave: state.wave },
      Math.min(judgeBatchSize, this.remainingOf(state)),
      state.unrated,
    );

    if (batch.attempted === 0) {
      return this.advance(state);
    }

    tally.judged += batch.judged;
    tally.judgeRequests += 1;
    tally.unrated += batch.unrated.length;

    return {
      cursor: null,
      processed: state.processed + batch.attempted,
      unrated: [...state.unrated, ...batch.unrated],
    };
  }

  /** Does the next batch of the state's phase, or moves on when the phase has nothing left. */
  private async nextBatch(
    saved: AssayState,
    context: AssayContext,
  ): Promise<"done" | BatchResult<AssayState>> {
    const state = this.withWave(saved);

    if (state.phase === "wave") {
      return this.waveBatch(state, context);
    }

    if (state.phase === "embed") {
      return this.embedBatch(state, context);
    }

    return state.phase === "nearest"
      ? this.placeBatch(state, context)
      : this.judgeBatch(state, context);
  }

  /** Places the next embedded readings after the cursor, or moves to the judge phase when none is left. */
  private async placeBatch(
    state: AssayState,
    { tally }: AssayContext,
  ): Promise<BatchResult<AssayState>> {
    const placed = await this.blockMeaning.placeReadings(
      state.wave,
      state.cursor,
      Math.min(EMBED_BATCH_SIZE, this.remainingOf(state)),
    );

    tally.placed += placed.count;

    return placed.count === 0
      ? this.advance(state)
      : { cursor: placed.last, processed: state.processed + placed.count };
  }

  /** Rejects a phonotactic or semantic survey, whose candidates are no spellings to read. */
  private async rejectSurveyWithoutSpellings(surveyId: string): Promise<void> {
    const [row] = await this.dataSource.query<{ marker: null | string }[]>(
      SURVEY_MARKER_SQL,
      [surveyId],
    );

    if (row === undefined) {
      throw new Error(`Survey ${surveyId} does not exist.`);
    }

    if (row.marker === SURVEY_MARKER) {
      throw new Error(
        `Survey ${surveyId} is a phonotactic survey: its candidates are sound sequences, and the assay reads spellings.`,
      );
    }

    if (row.marker === SEMANTIC_SURVEY_MARKER) {
      throw new Error(
        `Survey ${surveyId} is a semantic survey: its candidates are empty cells of a space of meanings with no spelling, and the assay reads spellings.`,
      );
    }
  }

  /** Picks the next wave, sized so the budget carries it through every phase, or ends the run when none is left. */
  private async waveBatch(
    state: AssayState,
    { surveyId }: AssayContext,
  ): Promise<"done" | BatchResult<AssayState>> {
    const wave = await this.blockMeaning.nextWave(
      surveyId,
      state.unrated,
      this.waveSize(state),
    );

    return wave.length === 0 ? "done" : { ...this.advance(state), wave };
  }

  // 🌎 Public Methods

  /** The state moved to the phase after its own, with no cursor; judging is followed by the next wave. */
  advance(state: AssayState): BatchResult<AssayState> {
    const next =
      ASSAY_PHASES[ASSAY_PHASES.indexOf(state.phase) + 1] ?? ASSAY_PHASES[0];

    return { cursor: null, phase: next, processed: state.processed };
  }

  /** Runs the survey's assay from where its last run stopped; a quota or budget stop is no error. */
  async assaySurvey(input: AssaySurveyInput): Promise<AssaySurveySummary> {
    const { judgeBatchSize, limit, surveyId } =
      assaySurveyInputSchema.parse(input);

    await this.rejectSurveyWithoutSpellings(surveyId);

    const tally: Tally = {
      embedded: 0,
      embedRequests: 0,
      judged: 0,
      judgeRequests: 0,
      placed: 0,
      unrated: 0,
    };
    const graph = await this.graphRuns.batchLoop<AssayState>({
      nextBatch: async (state) =>
        this.nextBatch(state, { judgeBatchSize, surveyId, tally }),
    });
    const outcome = await this.graphRuns.run(
      graph,
      { arguments: { surveyId }, command: "assay" },
      {
        budget: limit ?? null,
        initial: {
          cursor: null,
          phase: ASSAY_PHASES[0],
          processed: 0,
          unrated: [],
          wave: [],
        },
      },
    );

    return {
      ...tally,
      finished: outcome.finished,
      model: this.model.generationModel,
      phase: outcome.state.phase,
      quotaExhausted: outcome.stoppedBy === "quota",
      resumed: outcome.resumed,
      ...(outcome.stoppedBy === undefined
        ? {}
        : { stoppedBy: outcome.stoppedBy }),
      surveyId,
    };
  }

  /** The readings the invocation may still process, unlimited when it has no budget. */
  remainingOf(state: AssayState): number {
    return state.budget ?? Number.POSITIVE_INFINITY;
  }

  /** Coinages in the next wave: one embedding request's worth, or what the budget can carry through every phase. */
  waveSize(state: AssayState): number {
    return Math.min(
      EMBED_BATCH_SIZE,
      Math.ceil(this.remainingOf(state) / PHASES_PER_COINAGE),
    );
  }

  /** The state with an empty wave when it was saved before waves existed, so its phases find nothing until the first. */
  withWave(saved: AssayState): AssayState {
    return { ...saved, wave: (saved as Partial<AssayState>).wave ?? [] };
  }
}
