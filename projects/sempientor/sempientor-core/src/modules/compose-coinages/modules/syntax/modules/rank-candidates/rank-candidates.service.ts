import { Inject, Injectable } from "@nestjs/common";

import { MODEL } from "../../../../../model/model.constants";
import { JUDGE_TIER } from "../../../../compose-coinages.constants";
import {
  readModelName,
  structuredReply,
} from "../../../semant/modules/synthesize-definitions/synthesize-definitions.utilities";

import {
  COMMENT_TIER,
  commentaryReplySchema,
  commentInputSchema,
  JUDGE_CEILING,
  judgmentsSchema,
  RankingConfigurationError,
  RankingModelError,
  rankOptionsSchema,
} from "./rank-candidates.constants";
import {
  commentaryPrompt,
  interpretCommentary,
  interpretJudgments,
  judgedInput,
  judgmentPrompt,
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
 * Ranks composed candidates by meaning and reach, builds the model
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

  /** The candidates the judge is asked about, each with its place: the first `JUDGE_CEILING` that have neighbors. */
  private asked(
    candidates: readonly MeaningJudgeInput[],
  ): { candidate: MeaningJudgeInput; index: number }[] {
    return candidates
      .slice(0, JUDGE_CEILING)
      .map((candidate, index) => ({ candidate, index }))
      .filter(({ candidate }) => candidate.neighbors.length > 0);
  }

  /** One judging request for the asked candidates; the verdicts in the order asked, or nothing when the reply fits no schema. */
  private async askJudge(
    sent: readonly { candidate: MeaningJudgeInput }[],
  ): Promise<(readonly string[] | undefined)[] | undefined> {
    this.configured();

    const reply = await this.reply({
      prompt: judgmentPrompt(
        sent.map(({ candidate }) => judgedInput(candidate)),
      ),
      schema: judgmentsSchema,
      tier: JUDGE_TIER,
    });

    return reply === undefined
      ? undefined
      : interpretJudgments(
          reply,
          sent.map(({ candidate }) => candidate.neighbors),
        );
  }

  /** Reads the generation model's name, so an unset one fails before any request. */
  private configured(): string {
    return readModelName(
      this.model,
      (cause) => new RankingConfigurationError(cause),
    );
  }

  /** One judging request over the first `JUDGE_CEILING` candidates with neighbors; the rest stay unjudged. */
  private async judge(
    candidates: readonly MeaningJudgeInput[],
  ): Promise<(readonly string[] | undefined)[]> {
    const verdicts = candidates.map((): readonly string[] | undefined => {
      return undefined;
    });
    const sent = this.asked(candidates);

    if (sent.length === 0) return verdicts;

    const judged = await this.askJudge(sent);

    if (judged === undefined) return verdicts;

    for (const [place, { index }] of sent.entries()) {
      verdicts[index] = judged[place];
    }

    return verdicts;
  }

  /** The model's structured reply, or nothing when it fits no schema; other errors are `RankingModelError`. */
  private async reply<Output extends Record<string, unknown>>(request: {
    prompt: string;
    schema: z.ZodType<Output>;
    tier: Parameters<Model["generateStructured"]>[0];
  }): Promise<Output | undefined> {
    return structuredReply(
      this.model,
      request,
      (cause) => new RankingModelError(cause),
    );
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

    const model = this.configured();
    const reply = await this.reply({
      prompt: commentaryPrompt(description, kept),
      schema: commentaryReplySchema,
      tier: COMMENT_TIER,
    });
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

  /** The candidates ordered best fitting first; none is dropped. */
  rank(
    candidates: readonly ComposedCandidate[],
    options: RankOptions = {},
  ): RankedCandidate[] {
    return rankComposed(candidates, rankOptionsSchema.parse(options));
  }
}
