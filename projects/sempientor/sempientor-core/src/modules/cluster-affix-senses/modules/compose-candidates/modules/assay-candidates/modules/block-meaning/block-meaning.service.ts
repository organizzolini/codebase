import { Inject, Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../../../../../../../embed-senses/embed-senses.constants";
import { assertVectorWidth } from "../../../../../../../embed-senses/embed-senses.utilities";
import { MODEL } from "../../../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../../../similar-senses/similar-senses.service";
import { ModelVerdictsService } from "../model-verdicts/model-verdicts.service";

import {
  blockMeaningInputSchema,
  JUDGE_TIER,
  judgmentsSchema,
  MeaningEmbeddingCountError,
  NEIGHBOR_SENSES_SQL,
  PARTS_SQL,
  ROOT_GLOSS_LIMIT,
} from "./block-meaning.constants";
import {
  applyJudgments,
  chunk,
  groupDescriptions,
  judgedInput,
  judgmentPrompt,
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

/**
 * Assays whether a different word already carries a pending candidate's meaning:
 * it embeds a description built from the candidate's parts, searches the senses
 * with the similarity funnel, and has the model judge the nearest ones. It
 * records a separate meaning verdict, and form blocking is not touched.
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

      const similar = await this.similarSenses.findSimilar({ count, point });

      found.push({
        ...candidate,
        neighbors: await this.dataSource.query<Neighbor[]>(
          NEIGHBOR_SENSES_SQL,
          [similar.map(({ senseId }) => senseId)],
        ),
      });
    }

    return found;
  }

  /** Sends one group to the judge and records the verdicts it gave, adding to the run. */
  private async judgeGroup(
    group: readonly NeighboredCandidate[],
    run: Run,
  ): Promise<void> {
    const { output } = await this.model.generateStructured(
      JUDGE_TIER,
      judgmentsSchema,
      judgmentPrompt(group.map((candidate) => judgedInput(candidate))),
    );
    const applied = applyJudgments(group, output);

    await this.modelVerdicts.recordVerdicts({
      assay: "meaning",
      judgments: applied.judgments,
      model: this.model.generationModel,
      modelVersion: this.model.generationVersion,
    });
    run.blocked.push(...applied.blocked);
    run.judged += applied.judgments.length;
    run.judgeRequests += 1;
    run.unjudged += applied.unjudged;
  }

  // 🌎 Public Methods

  /** Judges pending candidates in fixed-size groups, recording each group's verdicts before the next request. */
  async blockMeaning(input: BlockMeaningInput): Promise<BlockMeaningSummary> {
    const { embedBatchSize, judgeBatchSize, limit, neighbors, surveyId } =
      blockMeaningInputSchema.parse(input);
    const pending = await this.modelVerdicts.pendingCandidates({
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
      unjudged: 0,
      unsearched: 0,
    };

    for (const slice of chunk(described, embedBatchSize)) {
      const found = await this.findNeighbors(slice, neighbors);
      const searched = found.filter(
        (candidate) => candidate.neighbors.length > 0,
      );

      run.embedRequests += 1;
      run.unsearched += found.length - searched.length;

      for (const group of chunk(searched, judgeBatchSize)) {
        await this.judgeGroup(group, run);
      }
    }

    return {
      blocked: run.blocked,
      embedRequests: run.embedRequests,
      failed: run.blocked.length,
      judgeRequests: run.judgeRequests,
      model: this.model.generationModel,
      passed: run.judged - run.blocked.length,
      pending: pending.length,
      unjudged: run.unjudged,
      unsearched: run.unsearched,
      version: this.model.generationVersion,
    };
  }

  /** The pending candidates' descriptions, built from their parts as documented, in the order given. */
  async describeCandidates(
    candidates: readonly { form: string; id: string }[],
  ): Promise<CandidateDescription[]> {
    const rows = await this.dataSource.query<PartRow[]>(PARTS_SQL, [
      candidates.map(({ id }) => id),
      ROOT_GLOSS_LIMIT,
    ]);

    return groupDescriptions(candidates, rows);
  }
}
