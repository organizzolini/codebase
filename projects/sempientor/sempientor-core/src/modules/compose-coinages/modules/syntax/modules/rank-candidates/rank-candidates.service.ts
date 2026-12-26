import { Inject, Injectable } from "@nestjs/common";

import { MODEL } from "../../../../../model/model.constants";
import { JUDGE_TIER } from "../../../../compose-coinages.constants";
import { ReadRepliesService } from "../../../semant/modules/synthesize-definitions/modules/read-replies/read-replies.service";

import {
  COMMENT_FAILURE_REASONS,
  COMMENT_INSTRUCTIONS,
  COMMENT_TIER,
  commentaryEntrySchema,
  commentaryReplySchema,
  commentInputSchema,
  JUDGE_CEILING,
  JUDGE_INSTRUCTIONS,
  judgmentsSchema,
  MAX_COMMENTARY_LENGTH,
  MAX_RATIONALE_LENGTH,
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
  SimilarWordSense,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  CandidateCommentary,
  CheckedCommentary,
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

  constructor(
    @Inject(MODEL) private readonly model: Model,
    private readonly readRepliesService: ReadRepliesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The text on one line with no angle brackets, so it cannot open or close a tag. */
  private angleFree(text: string): string {
    return text.replaceAll(/[\r\n]+/gu, " ").replaceAll(/[<>]/gu, "");
  }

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
      prompt: this.judgmentPrompt(
        sent.map(({ candidate }) => this.judgedInput(candidate)),
      ),
      schema: judgmentsSchema,
      tier: JUDGE_TIER,
    });

    return reply === undefined
      ? undefined
      : this.interpretJudgments(
          reply,
          sent.map(({ candidate }) => candidate.neighbors),
        );
  }

  /** Byte order of two spellings, which for the lowercase letters of a form is code unit order. */
  private compareText(a: string, b: string): number {
    if (a === b) return 0;

    return a < b ? -1 : 1;
  }

  /** Reads the generation model's name, so an unset one fails before any request. */
  private configured(): string {
    return this.readRepliesService.readModelName(
      this.model,
      (cause) => new RankingConfigurationError(cause),
    );
  }

  /** A part as a tag: its place, kind, form and how it fit, with the matched sense and the applied definition. */
  private describePart(part: CandidatePart): string {
    const lines = [
      `- matched sense: ${this.readRepliesService.clip(this.readRepliesService.plain(part.gloss))}`,
    ];

    if (part.definition !== null) {
      lines.push(
        `- applied as: ${this.readRepliesService.clip(this.readRepliesService.plain(part.definition))}`,
      );
    }

    return `<part n="${part.position + 1}" kind="${this.readRepliesService.plain(part.kind)}" form="${this.readRepliesService.plain(part.form)}" similarity="${part.similarity.toFixed(2)}">\n${lines.join("\n")}\n</part>`;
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

  /** The model's structured reply, or nothing when it fits no schema; other errors are `RankingModelError`. */
  private async reply<Output extends Record<string, unknown>>(request: {
    prompt: string;
    schema: z.ZodType<Output>;
    tier: Parameters<Model["generateStructured"]>[0];
  }): Promise<Output | undefined> {
    return this.readRepliesService.structuredReply(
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

  /** The value held to between 0 and 1; not a number counts as 0. */
  private unit(value: number): number {
    return Number.isNaN(value) ? 0 : Math.min(1, Math.max(0, value));
  }

  // 🌎 Public Methods

  /** One entry of a reply as commentary within the caps, or the reason it is not. */
  public checkCommentary(entry: unknown): CheckedCommentary {
    const parsed = commentaryEntrySchema.safeParse(entry);

    if (!parsed.success) return { reason: COMMENT_FAILURE_REASONS.invalid };

    const rationale = this.readRepliesService.oneLine(parsed.data.rationale);
    const commentary = this.readRepliesService.oneLine(parsed.data.commentary);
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
  public commentaryPrompt(
    description: string,
    ranked: readonly RankedCandidate[],
  ): string {
    return [
      COMMENT_INSTRUCTIONS,
      `<description>${this.readRepliesService.plain(description)}</description>`,
      ...ranked.map(
        ({ candidate }, index) =>
          `<candidate n="${index + 1}" form="${this.readRepliesService.plain(candidate.form)}" attested="${String(candidate.flags.attested)}">\n${candidate.parts
            .map((part) => this.describePart(part))
            .join("\n")}\n</candidate>`,
      ),
    ].join("\n\n");
  }

  /** Each candidate's first entry in the reply, by index; one it does not name stays undefined. */
  public interpretCommentary(
    output: z.output<typeof commentaryReplySchema>,
    size: number,
  ): unknown[] {
    return this.readRepliesService.placeEntries(
      output.commentaries,
      size,
      (entry) => this.numberOf(entry),
    );
  }

  /** The reply as the sense ids each candidate's judgment names, by position; one missing, repeated or naming no listed sense gives nothing. */
  public interpretJudgments(
    output: z.output<typeof judgmentsSchema>,
    neighborLists: readonly (readonly SimilarWordSense[])[],
  ): (string[] | undefined)[] {
    const judged = Array.from(
      { length: neighborLists.length },
      (): string[] | undefined => undefined,
    );

    for (const entry of output.judgments) {
      const { candidate, carriedBy } = entry;
      const listed = neighborLists[candidate - 1];

      if (
        listed !== undefined &&
        judged[candidate - 1] === undefined &&
        carriedBy.every((number) => number >= 1 && number <= listed.length)
      ) {
        const carried = new Set(carriedBy);

        judged[candidate - 1] = listed
          .filter((_, index) => carried.has(index + 1))
          .map(({ senseId }) => senseId);
      }
    }

    return judged;
  }

  /** What the judge is shown of a candidate, and with the instructions what is hashed as its input. */
  public judgedInput(candidate: MeaningJudgeInput): string {
    const senses = candidate.neighbors.map(
      ({ gloss, lemma, partOfSpeech }, index) =>
        `${index + 1}. ${this.angleFree(lemma)} (${this.angleFree(partOfSpeech)}): ${this.angleFree(gloss)}`,
    );

    return [
      this.angleFree(candidate.form),
      `Meaning: ${this.angleFree(candidate.description)}`,
      "Similar senses:",
      ...senses,
    ].join("\n");
  }

  /** The request for one group: the instructions, then each candidate in its own numbered tag. */
  public judgmentPrompt(inputs: readonly string[]): string {
    return [
      JUDGE_INSTRUCTIONS,
      ...inputs.map(
        (input, index) =>
          `<candidate n="${index + 1}">\n${input}\n</candidate>`,
      ),
    ].join("\n\n");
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
    return this.rankComposed(candidates, rankOptionsSchema.parse(options));
  }

  /** Orders candidates by how well their parts fit the description, best first, ties by spelling then fewer parts; none is dropped. */
  public rankComposed(
    candidates: readonly ComposedCandidate[],
    options: z.output<typeof rankOptionsSchema>,
  ): RankedCandidate[] {
    const scored = candidates.map((candidate) => {
      const semantic = this.semanticFit(candidate.parts, options.affixShare);

      return { candidate, components: { semantic }, score: semantic };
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
  public settleCommentary(
    named: readonly unknown[] | undefined,
    candidate: number,
  ): CheckedCommentary {
    return this.readRepliesService.settleEntry(named, candidate, {
      check: (entry) => this.checkCommentary(entry),
      reasons: COMMENT_FAILURE_REASONS,
    });
  }
}
