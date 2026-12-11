import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import {
  DailyQuotaExhaustedError,
  InferenceMissError,
} from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../../../../../../../embed-senses/embed-senses.constants";
import { assertVectorWidth } from "../../../../../../../embed-senses/embed-senses.utilities";
import { MODEL } from "../../../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../../../similar-senses/similar-senses.service";
import { ModelVerdictsService } from "../model-verdicts/model-verdicts.service";

import {
  blockMeaningInputSchema,
  DESCRIPTION_PARTS_SQL,
  JUDGE_TIER,
  judgmentsSchema,
  MeaningEmbeddingCountError,
  NEIGHBOR_SENSES_SQL,
  OWN_ROOT_SLACK,
  ROOT_GLOSS_LIMIT,
} from "./block-meaning.constants";
import {
  applyJudgments,
  chunk,
  groupDescriptions,
  judgedInput,
  judgmentPrompt,
  withoutRootsAndAffixes,
} from "./block-meaning.utilities";

import type { Model } from "../../../../../../../model/model.types";
import type {
  BlockMeaningInput,
  BlockMeaningSummary,
  CandidateDescription,
  Neighbor,
  NeighboredCandidate,
  PartRow,
  Run,
} from "./block-meaning.types";
import type { z } from "zod";

/**
 * Assays whether a different word already carries a pending candidate's
 * meaning: it embeds a description built from the candidate's parts, searches
 * the senses with the similarity funnel, and has the model judge the nearest
 * ones. A spent daily quota ends the run with `quotaExhausted` set.
 */
@Injectable()
export class BlockMeaningService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly modelVerdicts: ModelVerdictsService,
    private readonly similarSenses: SimilarSensesService,
    @Inject(MODEL) private readonly model: Model,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Embeds, searches and judges the described candidates slice by slice, adding to the run. */
  private async assayDescribed(
    described: readonly CandidateDescription[],
    run: Run,
    sizes: {
      embedBatchSize: number;
      judgeBatchSize: number;
      neighbors: number;
    },
  ): Promise<void> {
    for (const slice of chunk(described, sizes.embedBatchSize)) {
      const found = await this.findNeighbors(slice, sizes.neighbors);
      const searched = found.filter(
        (candidate) => candidate.neighbors.length > 0,
      );

      run.embedRequests += 1;
      run.unsearched += found.length - searched.length;

      for (const group of chunk(searched, sizes.judgeBatchSize)) {
        await this.judgeGroup(group, run);
      }
    }
  }

  /** Embeds one slice of descriptions and finds each one's nearest senses, best first. */
  private async findNeighbors(
    slice: readonly CandidateDescription[],
    count: number,
  ): Promise<NeighboredCandidate[]> {
    const { output } = await this.model.embed(
      slice.map(({ description }) => description),
      { dimensions: EMBEDDING_COLUMN_WIDTH },
    );

    assertVectorWidth(output.vectors, EMBEDDING_COLUMN_WIDTH);

    const found: NeighboredCandidate[] = [];

    for (const [index, candidate] of slice.entries()) {
      const point = output.vectors[index];

      if (point === undefined) {
        throw new MeaningEmbeddingCountError(
          slice.length,
          output.vectors.length,
        );
      }

      // Fetches extra, since the candidate's own roots and affix entries may fill the first places.
      const similar = await this.similarSenses.findSimilar({
        count: count + OWN_ROOT_SLACK,
        point,
      });
      const senses = await this.dataSource.query<Neighbor[]>(
        NEIGHBOR_SENSES_SQL,
        [similar.map(({ senseId }) => senseId)],
      );

      found.push({
        ...candidate,
        neighbors: withoutRootsAndAffixes(senses, candidate.rootForms, count),
      });
    }

    return found;
  }

  /** Sends one group to the judge and records the verdicts it gave, adding to the run. */
  private async judgeGroup(
    group: readonly NeighboredCandidate[],
    run: Run,
  ): Promise<void> {
    const reply = await this.reply(group);

    run.judgeRequests += 1;
    run.lastProcessed = group.map(({ form }) => form).pop();

    if (reply === undefined) {
      run.unjudged += group.length;

      return;
    }

    const applied = applyJudgments(group, reply);

    await this.modelVerdicts.recordVerdicts({
      assay: "meaning",
      judgments: applied.judgments,
      model: this.model.generationModel,
      modelVersion: this.model.generationVersion,
    });
    run.blocked.push(...applied.blocked);
    run.judged += applied.judgments.length;
    run.unjudged += applied.unjudged;
  }

  /** The judge's structured reply to a group, or nothing when it fits no schema; other errors surface. */
  private async reply(
    group: readonly NeighboredCandidate[],
  ): Promise<undefined | z.output<typeof judgmentsSchema>> {
    try {
      const { output } = await this.model.generateStructured(
        JUDGE_TIER,
        judgmentsSchema,
        judgmentPrompt(group.map((candidate) => judgedInput(candidate))),
      );

      return output;
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return undefined;
      }

      throw error;
    }
  }

  // 🌎 Public Methods

  /** Judges pending candidates in fixed-size groups, recording each group's verdicts before the next request. */
  async blockMeaning(input: BlockMeaningInput): Promise<BlockMeaningSummary> {
    const {
      afterForm,
      embedBatchSize,
      judgeBatchSize,
      limit,
      neighbors,
      surveyId,
    } = blockMeaningInputSchema.parse(input);
    const pending = await this.modelVerdicts.pendingCandidates({
      afterForm,
      assay: "meaning",
      limit,
      model: this.model.generationModel,
      modelVersion: this.model.generationVersion,
      surveyId,
    });
    const described = await this.describeCandidates(pending);
    const run: Run = {
      blocked: [],
      embedRequests: 0,
      judged: 0,
      judgeRequests: 0,
      lastProcessed: undefined,
      quotaExhausted: false,
      unjudged: 0,
      unsearched: 0,
    };

    try {
      await this.assayDescribed(described, run, {
        embedBatchSize,
        judgeBatchSize,
        neighbors,
      });
    } catch (error) {
      // A spent quota ends the run; the groups already recorded stay recorded.
      if (!(error instanceof DailyQuotaExhaustedError)) {
        throw error;
      }

      run.quotaExhausted = true;
    }

    return {
      blocked: run.blocked,
      embedRequests: run.embedRequests,
      failed: run.blocked.length,
      judgeRequests: run.judgeRequests,
      lastForm: run.quotaExhausted
        ? (run.lastProcessed ?? null)
        : (pending.at(-1)?.form ?? null),
      model: this.model.generationModel,
      passed: run.judged - run.blocked.length,
      pending: pending.length,
      quotaExhausted: run.quotaExhausted,
      unjudged: run.unjudged,
      unsearched: run.unsearched,
      version: this.model.generationVersion,
    };
  }

  /** The pending candidates' descriptions, built from their parts as documented, in the order given. */
  async describeCandidates(
    candidates: readonly { form: string; id: string }[],
  ): Promise<CandidateDescription[]> {
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      candidates.map(({ id }) => id),
      ROOT_GLOSS_LIMIT,
    ]);

    return groupDescriptions(candidates, rows);
  }
}
