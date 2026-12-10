import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { InferenceMissError } from "@codebase/inference";

import { MODEL } from "../../../../../model/model.constants";
import {
  JUDGE_TIER,
  judgmentsSchema,
} from "../assay-candidates/modules/block-meaning/block-meaning.constants";
import {
  interpretJudgments,
  judgedInput,
  judgmentPrompt,
} from "../assay-candidates/modules/block-meaning/block-meaning.utilities";

import {
  COMMENT_TIER,
  commentaryReplySchema,
  commentInputSchema,
  JUDGE_CEILING,
  RankingConfigurationError,
  RankingModelError,
  rankOptionsSchema,
} from "./rank-candidates.constants";
import {
  commentaryPrompt,
  interpretCommentary,
  rankComposed,
  settleCommentary,
} from "./rank-candidates.utilities";

import type { Model } from "../../../../../model/model.types";
import type {
  ComposedCandidate,
  MeaningJudge,
  MeaningJudgeInput,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  CandidateCommentary,
  CommentaryFailure,
  CommentedCandidates,
  CommentInput,
  RankedCandidate,
  RankOptions,
} from "./rank-candidates.types";
import type { z } from "zod";

/**
 * Ranks composed candidates by meaning, sound and reach, builds the model
 * judge of meaning blocking, and writes etymological commentary for the best
 * ones, each in one request. It reads and writes no database.
 */
@Injectable()
export class RankCandidatesService {
  // 🏗 Dependency Injection

  constructor(@Inject(MODEL) private readonly model: Model) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One judging request over the first `JUDGE_CEILING` candidates with neighbors; the rest stay unjudged. */
  private async judge(
    candidates: readonly MeaningJudgeInput[],
  ): Promise<(readonly string[] | undefined)[]> {
    const verdicts = candidates.map((): readonly string[] | undefined => {
      return undefined;
    });
    const sent = candidates
      .slice(0, JUDGE_CEILING)
      .map((candidate, index) => ({ candidate, index }))
      .filter(({ candidate }) => candidate.neighbors.length > 0);

    if (sent.length === 0) return verdicts;

    this.modelName();

    const reply = await this.reply(
      JUDGE_TIER,
      judgmentsSchema,
      judgmentPrompt(
        sent.map(({ candidate }) =>
          judgedInput({
            ...candidate,
            candidateId: candidate.form,
            rootForms: [],
          }),
        ),
      ),
    );

    if (reply === undefined) return verdicts;

    const judged = interpretJudgments(
      reply,
      sent.map(({ candidate }) => candidate.neighbors),
    );

    for (const [place, { index }] of sent.entries()) {
      verdicts[index] = judged[place];
    }

    return verdicts;
  }

  /** The generation model's name; an unset variable is a `RankingConfigurationError`, so no request is spent on it. */
  private modelName(): string {
    try {
      return this.model.generationModel;
    } catch (error) {
      if (error instanceof ZodError) throw new RankingConfigurationError(error);

      throw error;
    }
  }

  /** The model's structured reply, or nothing when it fits no schema; any other error is a model error. */
  private async reply<Output extends Record<string, unknown>>(
    tier: Parameters<Model["generateStructured"]>[0],
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<Output | undefined> {
    try {
      const { output } = await this.model.generateStructured(
        tier,
        schema,
        prompt,
      );

      return output;
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return undefined;
      }

      throw new RankingModelError(error);
    }
  }

  // 🌎 Public Methods

  /** Writes commentary for each of the first ranked candidates with one request; none is sent for no candidates. */
  async comment(input: CommentInput): Promise<CommentedCandidates> {
    const { description, limit } = commentInputSchema.parse(input);
    const kept: readonly RankedCandidate[] = input.candidates.slice(0, limit);

    if (kept.length === 0) {
      return {
        commented: [],
        failed: [],
        model: null,
        outcome: "no-candidates",
        requests: 0,
        version: null,
      };
    }

    const model = this.modelName();
    const reply = await this.reply(
      COMMENT_TIER,
      commentaryReplySchema,
      commentaryPrompt(description, kept),
    );
    const named =
      reply === undefined ? undefined : interpretCommentary(reply, kept.length);
    const commented: CandidateCommentary[] = [];
    const failed: CommentaryFailure[] = [];

    for (const [candidate, ranked] of kept.entries()) {
      const settled = settleCommentary(named, candidate);

      if ("commentary" in settled) {
        commented.push({
          ...settled.commentary,
          candidate,
          form: ranked.candidate.form,
        });
      } else {
        failed.push({ candidate, reason: settled.reason });
      }
    }

    return {
      commented,
      failed,
      model,
      outcome: "commented",
      requests: 1,
      version: this.model.generationVersion,
    };
  }

  /** The judge for the meaning blocking of composed candidates: one request per call, over the first `JUDGE_CEILING` it is shown. */
  meaningJudge(): MeaningJudge {
    return async (candidates) => this.judge(candidates);
  }

  /** The candidates ordered best first with each score and its components; none is dropped. */
  rank(
    candidates: readonly ComposedCandidate[],
    options: RankOptions = {},
  ): RankedCandidate[] {
    return rankComposed(candidates, rankOptionsSchema.parse(options));
  }
}
