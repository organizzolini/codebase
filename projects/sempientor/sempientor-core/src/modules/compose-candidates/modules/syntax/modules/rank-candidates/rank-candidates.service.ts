import { Inject, Injectable } from "@nestjs/common";

import { FLOOR_PROBABILITY } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.constants";
import { MODEL } from "../../../../../model/model.constants";
import {
  JUDGE_TIER,
  judgmentsSchema,
} from "../../../block-meaning/block-meaning.constants";
import { BlockMeaningService } from "../../../block-meaning/block-meaning.service";
import { SynthesizeDefinitionsService } from "../../../synthesize-definitions/synthesize-definitions.service";

import {
  COMMENT_FAILURE_REASONS,
  COMMENT_INSTRUCTIONS,
  COMMENT_TIER,
  commentaryEntrySchema,
  commentaryReplySchema,
  commentInputSchema,
  JUDGE_CEILING,
  MAX_COMMENTARY_LENGTH,
  MAX_RATIONALE_LENGTH,
  PRODUCTIVITY_SATURATION,
  RankingConfigurationError,
  RankingModelError,
  rankOptionsSchema,
} from "./rank-candidates.constants";

import type { Model } from "../../../../../model/model.types";
import type {
  CandidatePart,
  ComposedCandidate,
  MeaningJudge,
  MeaningJudgeInput,
  Phonotactics,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  CandidateCommentary,
  CheckedCommentary,
  CommentaryFailure,
  CommentedCandidates,
  CommentInput,
  RankComponents,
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

  constructor(
    @Inject(MODEL) private readonly model: Model,
    private readonly synthesis: SynthesizeDefinitionsService,
    private readonly blockMeaning: BlockMeaningService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Byte order of two spellings, which for the lowercase letters of a form is code unit order. */
  private compareText(a: string, b: string): number {
    if (a === b) return 0;

    return a < b ? -1 : 1;
  }

  /** Reads the generation model's name, so an unset one fails before any request. */
  private configured(): string {
    return this.synthesis.readModelName(
      this.model,
      (cause) => new RankingConfigurationError(cause),
    );
  }

  /** A part as a tag: its place, kind, form and how it fit, with the matched sense and the applied definition. */
  private describePart(part: CandidatePart): string {
    const lines = [
      `- matched sense: ${this.synthesis.clip(this.synthesis.plain(part.gloss))}`,
    ];

    if (part.definition !== null) {
      lines.push(
        `- applied as: ${this.synthesis.clip(this.synthesis.plain(part.definition))}`,
      );
    }

    return `<part n="${part.position + 1}" kind="${this.synthesis.plain(part.kind)}" form="${this.synthesis.plain(part.form)}" similarity="${part.similarity.toFixed(2)}">\n${lines.join("\n")}\n</part>`;
  }

  /** One judging request over the first `JUDGE_CEILING` candidates with neighbors; the rest stay unjudged. */
  private async judge(
    candidates: readonly MeaningJudgeInput[],
  ): Promise<(readonly string[] | undefined)[]> {
    const verdicts = candidates.map((): readonly string[] | undefined => {
      return undefined;
    });
    const sent = this.sendable(candidates);

    if (sent.length === 0) return verdicts;

    this.configured();

    const reply = await this.reply({
      prompt: this.judgmentRequest(sent),
      schema: judgmentsSchema,
      tier: JUDGE_TIER,
    });

    if (reply === undefined) return verdicts;

    const judged = this.blockMeaning.interpretJudgments(
      reply,
      sent.map(({ candidate }) => candidate.neighbors),
    );

    for (const [place, { index }] of sent.entries()) {
      verdicts[index] = judged[place];
    }

    return verdicts;
  }

  /** The judging prompt over the candidates sent. */
  private judgmentRequest(
    sent: readonly { candidate: MeaningJudgeInput; index: number }[],
  ): string {
    return this.blockMeaning.judgmentPrompt(
      sent.map(({ candidate }) =>
        this.blockMeaning.judgedInput({
          ...candidate,
          candidateId: candidate.form,
          rootForms: [],
        }),
      ),
    );
  }

  /** The mean of the values, 0 for none. */
  private mean(values: readonly number[]): number {
    return values.length === 0
      ? 0
      : values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  /** The number an entry names, or 0 when it names none. */
  private numberOf(entry: unknown): number {
    const parsed = commentaryEntrySchema
      .pick({ candidate: true })
      .safeParse(entry);

    return parsed.success ? parsed.data.candidate : 0;
  }

  /** The score as plausibility: 1 for probability 1 down to 0 at the scorer's default floor (1e-6), by log; the neutral value when unrated. */
  private phonotacticFit(phonotactics: Phonotactics, neutral: number): number {
    return phonotactics.score === null
      ? neutral
      : this.unit(
          1 - Math.log(phonotactics.score) / Math.log(FLOOR_PROBABILITY),
        );
  }

  /** Why the fields cannot be kept, or undefined when each is written, within its cap and free of angle brackets. */
  private problem(rationale: string, commentary: string): string | undefined {
    if (/[<>]/u.test(rationale) || /[<>]/u.test(commentary))
      return COMMENT_FAILURE_REASONS.markup;

    if (rationale === "" || commentary === "")
      return COMMENT_FAILURE_REASONS.empty;

    return rationale.length > MAX_RATIONALE_LENGTH ||
      commentary.length > MAX_COMMENTARY_LENGTH
      ? COMMENT_FAILURE_REASONS.tooLong
      : undefined;
  }

  /** The fewest members as reach: log of one plus the members over the same at saturation, between 0 and 1. */
  private productivityFit(members: number): number {
    return this.unit(Math.log1p(members) / Math.log1p(PRODUCTIVITY_SATURATION));
  }

  /** The model's structured reply, or nothing when it fits no schema; other errors are `RankingModelError`. */
  private async reply<Output extends Record<string, unknown>>(request: {
    prompt: string;
    schema: z.ZodType<Output>;
    tier: Parameters<Model["generateStructured"]>[0];
  }): Promise<Output | undefined> {
    return this.synthesis.structuredReply(
      this.model,
      request,
      (cause) => new RankingModelError(cause),
    );
  }

  /** The parts' similarities as one: roots and affixes averaged apart, the affixes weighed by their share, whichever is present alone otherwise. */
  private semanticFit(
    parts: readonly CandidatePart[],
    affixShare: number,
  ): number {
    const roots = parts.filter(({ kind }) => kind === "root");
    const affixes = parts.filter(({ kind }) => kind !== "root");
    const rootMean = this.mean(roots.map(({ similarity }) => similarity));
    const affixMean = this.mean(affixes.map(({ similarity }) => similarity));

    if (affixes.length === 0) return this.unit(rootMean);

    if (roots.length === 0) return this.unit(affixMean);

    return this.unit((1 - affixShare) * rootMean + affixShare * affixMean);
  }

  /** The first `JUDGE_CEILING` candidates that have neighbors, each with its place. */
  private sendable(
    candidates: readonly MeaningJudgeInput[],
  ): { candidate: MeaningJudgeInput; index: number }[] {
    return candidates
      .slice(0, JUDGE_CEILING)
      .map((candidate, index) => ({ candidate, index }))
      .filter(({ candidate }) => candidate.neighbors.length > 0);
  }

  /** The value held to between 0 and 1; not a number counts as 0. */
  private unit(value: number): number {
    return Number.isNaN(value) ? 0 : Math.min(1, Math.max(0, value));
  }

  // 🌎 Public Methods

  /** One entry of a reply as commentary within the caps, or the reason it is not. */
  checkCommentary(entry: unknown): CheckedCommentary {
    const parsed = commentaryEntrySchema.safeParse(entry);

    if (!parsed.success) return { reason: COMMENT_FAILURE_REASONS.invalid };

    const rationale = this.synthesis.oneLine(parsed.data.rationale);
    const commentary = this.synthesis.oneLine(parsed.data.commentary);
    const reason = this.problem(rationale, commentary);

    return reason === undefined
      ? { commentary: { commentary, rationale } }
      : { reason };
  }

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
      prompt: this.commentaryPrompt(description, kept),
      schema: commentaryReplySchema,
      tier: COMMENT_TIER,
    });
    const named =
      reply === undefined
        ? undefined
        : this.interpretCommentary(reply, kept.length);
    const commented: CandidateCommentary[] = [];
    const failed: CommentaryFailure[] = [];

    for (const [candidate, ranked] of kept.entries()) {
      const settled = this.settleCommentary(named, candidate);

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

  /** The prompt: the instructions, the description, then each candidate in its own numbered tag. */
  commentaryPrompt(
    description: string,
    ranked: readonly RankedCandidate[],
  ): string {
    return [
      COMMENT_INSTRUCTIONS,
      `<description>${this.synthesis.plain(description)}</description>`,
      ...ranked.map(
        ({ candidate }, index) =>
          `<candidate n="${index + 1}" form="${this.synthesis.plain(candidate.form)}" attested="${String(candidate.flags.attested)}">\n${candidate.parts
            .map((part) => this.describePart(part))
            .join("\n")}\n</candidate>`,
      ),
    ].join("\n\n");
  }

  /** Each candidate's first entry in the reply, by index; one it does not name stays undefined. */
  interpretCommentary(
    output: z.output<typeof commentaryReplySchema>,
    size: number,
  ): unknown[] {
    return this.synthesis.placeEntries(output.commentaries, size, (entry) =>
      this.numberOf(entry),
    );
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
    return this.rankComposed(candidates, rankOptionsSchema.parse(options));
  }

  /** Scores and orders candidates by the weighted mean of the components, best first, ties by spelling then fewer parts; none is dropped. */
  rankComposed(
    candidates: readonly ComposedCandidate[],
    options: z.output<typeof rankOptionsSchema>,
  ): RankedCandidate[] {
    const { weights } = options;
    const total = weights.semantic + weights.phonotactic + weights.productivity;
    const scored = candidates.map((candidate) => {
      const components: RankComponents = {
        phonotactic: this.phonotacticFit(
          candidate.phonotactics,
          options.neutralPhonotactics,
        ),
        phonotacticScored: candidate.phonotactics.score !== null,
        productivity: this.productivityFit(candidate.productivity),
        semantic: this.semanticFit(candidate.parts, options.affixShare),
      };

      return {
        candidate,
        components,
        score:
          (weights.semantic * components.semantic +
            weights.phonotactic * components.phonotactic +
            weights.productivity * components.productivity) /
          total,
      };
    });

    return scored
      .toSorted(
        (a, b) =>
          b.score - a.score ||
          this.compareText(a.candidate.form, b.candidate.form) ||
          a.candidate.parts.length - b.candidate.parts.length,
      )
      .map((item, index) => ({ ...item, rank: index + 1 }));
  }

  /** A candidate's entry as commentary, or the reason it has none: no usable reply, no entry, or one that fails its checks. */
  settleCommentary(
    named: readonly unknown[] | undefined,
    candidate: number,
  ): CheckedCommentary {
    return this.synthesis.settleEntry(named, candidate, {
      check: (entry) => this.checkCommentary(entry),
      reasons: COMMENT_FAILURE_REASONS,
    });
  }
}
