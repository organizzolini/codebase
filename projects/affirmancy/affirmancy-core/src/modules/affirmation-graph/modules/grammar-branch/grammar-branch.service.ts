import { Injectable } from "@nestjs/common";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";

import {
  generatedAffirmationsSchema,
  rewrittenAffirmationSchema,
} from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import { describeGrammar } from "../../../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../../../research-graph/research-graph.constants";
import {
  AFFIRMATION_MAXIMUM_ATTEMPTS,
  AFFIRMATION_MAXIMUM_FACET_REJECTIONS,
} from "../../affirmation-graph.constants";
import { CandidateReviewService } from "../candidate-review/candidate-review.service";
import { RetryDelayService } from "../retry-delay/retry-delay.service";

import type {
  Facet,
  PromptGrammar,
  PromptRejectedAffirmation,
} from "../../../prompt/prompt.types";
import type {
  CandidateReview,
  StoredAffirmation,
} from "../../affirmation-graph.types";
import type {
  ClashRewriteInput,
  ClashRewriteUpdate,
  GeneratedCandidates,
  GrammarBranchAttempt,
  GrammarBranchInput,
  GrammarBranchUpdate,
  PendingFacet,
  WriteLoop,
  WriteLoopResult,
  WrittenAffirmation,
} from "./grammar-branch.types";
import type { TokenUsage } from "@codebase/inference";

/** Writes one grammar's affirmations, or rewrites one clashing affirmation, with one loop: generate, validate, retry, then store the kept texts. */
@Injectable()
export class GrammarBranchService {
  // 🏗 Dependency Injection

  constructor(
    private readonly candidateReview: CandidateReviewService,
    private readonly generation: GenerationService,
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    private readonly retryDelay: RetryDelayService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Trims a written affirmation as the Python pipeline did: leading symbols go, and so does trailing punctuation except `!` and `?`. */
  private cleanAffirmationText(text: string): string {
    return text
      .replaceAll(/^[^\p{L}\p{N}_\s]+|[^\p{L}\p{N}_\s!?]+$/gu, "")
      .trim();
  }

  /** The failure kept when an attempt wrote fewer affirmations than were still wanted, or none. */
  private describeShortfall(
    grammar: PromptGrammar,
    written: number,
    wanted: number,
  ): string[] {
    if (written >= wanted) {
      return [];
    }

    const name = describeGrammar(grammar).name;

    return [
      written === 0
        ? `[${name}] no affirmations were written`
        : `[${name}] ${written} of ${wanted} wanted affirmations were written`,
    ];
  }

  /** Asks the creative tier for one affirmation per pending facet and ties each answer to the facet it was requested for. */
  private async generateCandidates(
    input: GrammarBranchInput,
    pending: readonly PendingFacet[],
    rejected: readonly PromptRejectedAffirmation[],
  ): Promise<GeneratedCandidates> {
    const messages = this.prompts.affirmationsGenerateAffirmations({
      affirmations: input.affirmations,
      documentAnalysis: input.documentAnalysis,
      facets: pending.map(({ facet }) => facet),
      grammar: input.grammar,
      rejected,
      subject: input.subject,
    });
    const result = await this.inference.generateStructured(
      "creative",
      generatedAffirmationsSchema,
      { input: messages, signal: input.signal },
    );

    // The facet is fixed by position before a text that cleans to nothing is dropped, so the drop leaves a shortfall.
    const candidates = pending.flatMap(({ facet, index }, position) => {
      const text = this.cleanAffirmationText(
        result.output.affirmations.at(position) ?? "",
      );

      return text === ""
        ? []
        : [{ facetIndex: index, facetName: facet.name, text }];
    });

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage: "generate_affirmations",
        tier: "creative",
        usage: result.usage,
      },
      candidates,
      usage: result.usage,
    };
  }

  /** Asks the creative tier to rewrite the clashing affirmation from its assigned facet; the candidate names the facet the model wrote from. */
  private async generateRewrite(
    input: ClashRewriteInput,
    rejected: readonly PromptRejectedAffirmation[],
  ): Promise<GeneratedCandidates> {
    const messages = this.prompts.affirmationsRewriteAffirmation({
      affirmations: input.affirmations,
      assignedFacetName: input.assignedFacetName,
      avoid: input.avoid,
      documentAnalysis: input.documentAnalysis,
      facets: input.facets,
      facetUsage: input.facetUsage,
      grammar: input.grammar,
      rejected,
      replacing: input.replacing.text,
      subject: input.subject,
    });
    const result = await this.inference.generateStructured(
      "creative",
      rewrittenAffirmationSchema,
      { input: messages, signal: input.signal },
    );
    const text = this.cleanAffirmationText(result.output.affirmation);

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage: "rewrite_affirmation",
        tier: "creative",
        usage: result.usage,
      },
      // A rewrite has one affirmation and no facet position, so the index is not read.
      candidates:
        text === ""
          ? []
          : [{ facetIndex: 0, facetName: result.output.facetName, text }],
      usage: result.usage,
    };
  }

  /** The facets no kept affirmation was written for yet, with their positions, in the grammar's facet order. */
  private pendingFacets(
    facets: readonly Facet[],
    kept: readonly WrittenAffirmation[],
  ): PendingFacet[] {
    const covered = new Set(kept.map(({ facetIndex }) => facetIndex));

    return facets.flatMap((facet, index) =>
      covered.has(index) ? [] : [{ facet, index }],
    );
  }

  /** The candidates a validator rejected, each with the reasons it gave. */
  private rejectedCandidates(
    candidates: readonly WrittenAffirmation[],
    judged: readonly CandidateReview[],
  ): PromptRejectedAffirmation[] {
    return candidates.flatMap(({ facetName, text }, position) => {
      const review = judged.at(position)?.review;

      if (review === undefined || review.passed) {
        return [];
      }

      const reason = [review.grammar, review.subject]
        .filter(({ valid }) => !valid)
        .map((verdict) => verdict.reason)
        .join("; ");

      return [{ facetName, reason, text }];
    });
  }

  /** Has both validators judge each candidate, in order. */
  private async reviewCandidates(
    input: WriteLoop["context"],
    attempt: number,
    candidates: readonly WrittenAffirmation[],
  ): Promise<CandidateReview[]> {
    const reviews: CandidateReview[] = [];

    for (const { text } of candidates) {
      reviews.push(
        await this.candidateReview.reviewCandidate({
          attempt,
          document: input.document,
          grammar: input.grammar,
          signal: input.signal,
          subject: input.subject,
          text,
        }),
      );
    }

    return reviews;
  }

  /** Stores the kept affirmations in the grammar's facet order in one call and returns them with their ids, ranks and facets. */
  private async storeKept(
    input: GrammarBranchInput,
    kept: readonly WrittenAffirmation[],
  ): Promise<StoredAffirmation[]> {
    if (kept.length === 0) {
      return [];
    }

    const ordered = kept.toSorted(
      (first, second) => first.facetIndex - second.facetIndex,
    );
    const texts = ordered.map(({ text }) => text);

    const ids = await this.generation.addAffirmations(
      { subjectId: input.subjectId, subjectType: input.subjectType },
      input.threadId,
      { grammarId: input.grammar.id, texts },
    );

    return this.toStoredAffirmations(input.grammar.id, ids, ordered);
  }

  /** Adds up token counts. */
  private sumTokenUsage(usages: readonly TokenUsage[]): TokenUsage {
    return usages.reduce<TokenUsage>(
      (total, usage) => ({
        inputTokens: total.inputTokens + usage.inputTokens,
        outputTokens: total.outputTokens + usage.outputTokens,
        totalTokens: total.totalTokens + usage.totalTokens,
      }),
      NO_TOKEN_USAGE,
    );
  }

  /** The input with every pending facet that was rejected too often traded for a free one, where there is one. */
  private swapStuckFacets(
    input: GrammarBranchInput,
    pending: readonly PendingFacet[],
    rejected: readonly PromptRejectedAffirmation[],
  ): GrammarBranchInput {
    let { affirmations, facets } = input;

    for (const { facet: stuck, index } of pending) {
      const rejections = rejected.filter(
        ({ facetName }) => facetName === stuck.name,
      );
      const swap =
        rejections.length < AFFIRMATION_MAXIMUM_FACET_REJECTIONS
          ? undefined
          : input.swapFacet(stuck.name);

      if (swap !== undefined) {
        ({ affirmations } = swap);
        facets = facets.with(index, swap.facet);
      }
    }

    return { ...input, affirmations, facets };
  }

  /** Sums up one attempt: what it called, which candidates passed, and which were rejected and why. */
  private toAttempt(
    { call, candidates, usage }: GeneratedCandidates,
    judged: readonly CandidateReview[],
    shortfall: readonly string[],
  ): GrammarBranchAttempt {
    return {
      calls: [call, ...judged.flatMap(({ calls }) => calls)],
      failures: [...judged.flatMap(({ failures }) => failures), ...shortfall],
      passed: candidates.filter(
        (_candidate, position) => judged.at(position)?.review.passed === true,
      ),
      rejected: this.rejectedCandidates(candidates, judged),
      reviews: judged.map(({ review }) => review),
      usages: [usage, ...judged.flatMap(({ usages }) => usages)],
    };
  }

  /** What the branch merges into the graph state: its calls, outcome, reviews and stored lines. */
  private toBranchUpdate(
    input: GrammarBranchInput,
    written: Readonly<{
      attempts: readonly GrammarBranchAttempt[];
      kept: readonly WrittenAffirmation[];
      storedAffirmations: StoredAffirmation[];
    }>,
  ): GrammarBranchUpdate {
    const { attempts, kept, storedAffirmations } = written;

    return {
      modelCalls: attempts.flatMap(({ calls }) => calls),
      outcomes: [
        {
          attempts: attempts.length,
          exhausted: this.pendingFacets(input.facets, kept).length > 0,
          grammarId: input.grammar.id,
          grammarIndex: input.grammarIndex,
          keptCount: kept.length,
          rejectedCount: attempts.reduce(
            (total, { rejected }) => total + rejected.length,
            0,
          ),
        },
      ],
      reviews: attempts.flatMap(({ reviews }) => reviews),
      storedAffirmations,
      tokenUsage: this.sumTokenUsage(attempts.flatMap(({ usages }) => usages)),
      validationFailures: attempts.flatMap(({ failures }) => failures),
    };
  }

  /** Pairs the row ids a store returned, in insert order, with the affirmations they were stored for. */
  private toStoredAffirmations(
    grammarId: string,
    ids: readonly string[],
    ordered: readonly WrittenAffirmation[],
  ): StoredAffirmation[] {
    return ids.map((id, index) => {
      const written = ordered.at(index);

      if (written === undefined) {
        throw new Error(`There is no text for the stored affirmation ${id}`);
      }

      const { facetName, text } = written;

      return { facetName, grammarId, id, rank: index + 1, text };
    });
  }

  /** One attempt, given the ones before it: generate, then have both validators judge what was kept of it. */
  private async writeAttempt(
    loop: WriteLoop,
    earlier: readonly GrammarBranchAttempt[],
  ): Promise<GrammarBranchAttempt> {
    const kept = earlier.flatMap(({ passed }) => passed);
    const rejections = earlier.flatMap(({ rejected }) => rejected);
    const wanted = loop.wanted(kept);
    const generated = await loop.generate(kept, rejections);
    const judged = await this.reviewCandidates(
      loop.context,
      earlier.length + 1,
      generated.candidates,
    );

    // A short attempt is a failure too, so the shortfall is recorded with the rejections.
    return this.toAttempt(
      generated,
      judged,
      this.describeShortfall(
        loop.context.grammar,
        generated.candidates.length,
        wanted,
      ),
    );
  }

  /** Attempts until nothing is wanted, attempts run out or the run aborts; a throw becomes the failure the loop describes, unless aborted. */
  private async writeUntilDone(loop: WriteLoop): Promise<WriteLoopResult> {
    const kept: WrittenAffirmation[] = [];
    const attempts: GrammarBranchAttempt[] = [];
    let failure: string | undefined;

    while (
      failure === undefined &&
      attempts.length < AFFIRMATION_MAXIMUM_ATTEMPTS &&
      !loop.context.signal?.aborted &&
      loop.wanted(kept) > 0
    ) {
      if (attempts.length > 0) {
        await this.retryDelay.wait(attempts.length);
      }

      try {
        const result = await this.writeAttempt(loop, attempts);

        kept.push(...result.passed);
        attempts.push(result);
      } catch (error) {
        if (
          loop.describeFailure === undefined ||
          loop.context.signal?.aborted
        ) {
          throw error;
        }

        failure = loop.describeFailure(error);
      }
    }

    return { attempts, failure, kept };
  }

  // 🌎 Public Methods

  /** Rewrites one clashing affirmation until a rewrite passes both validators, then updates its row. */
  async rewriteAffirmation(
    input: ClashRewriteInput,
  ): Promise<ClashRewriteUpdate> {
    const { attempts, failure, kept } = await this.writeUntilDone({
      context: input,
      describeFailure: (error) =>
        `Rewrite of '${input.replacing.text}' failed: ${error instanceof Error ? error.message : String(error)}`,
      generate: async (_passed, rejected) =>
        this.generateRewrite(input, rejected),
      wanted: (passed) => (passed.length === 0 ? 1 : 0),
    });
    const [rewrite] = kept;

    if (rewrite !== undefined) {
      await this.generation.updateText(input.replacing.id, rewrite.text);
    }

    // The affirmation takes the facet the rewrite named when it is a known one, otherwise keeps its tag.
    const facetName = input.facets.some(
      ({ name }) => name === rewrite?.facetName,
    )
      ? rewrite?.facetName
      : input.replacing.facetName;

    return {
      modelCalls: attempts.flatMap(({ calls }) => calls),
      reviews: attempts.flatMap(({ reviews }) => reviews),
      rewrittenCount: rewrite === undefined ? 0 : 1,
      storedAffirmations:
        rewrite === undefined
          ? []
          : [
              {
                ...input.replacing,
                text: rewrite.text,
                ...(facetName === undefined ? {} : { facetName }),
              },
            ],
      tokenUsage: this.sumTokenUsage(attempts.flatMap(({ usages }) => usages)),
      validationFailures: [
        ...attempts.flatMap(({ failures }) => failures),
        ...(failure === undefined ? [] : [failure]),
      ],
    };
  }

  /** Writes one grammar until it has its affirmations or runs out of attempts, stores the kept ones and reports how it went. */
  async writeGrammar(input: GrammarBranchInput): Promise<GrammarBranchUpdate> {
    // Swaps change the facets between attempts, never how many there are.
    let current = input;
    const { attempts, kept } = await this.writeUntilDone({
      context: input,
      generate: async (passed, rejected) => {
        current = this.swapStuckFacets(
          current,
          this.pendingFacets(current.facets, passed),
          rejected,
        );

        return this.generateCandidates(
          current,
          this.pendingFacets(current.facets, passed),
          rejected,
        );
      },
      wanted: (passed) => this.pendingFacets(input.facets, passed).length,
    });
    const storedAffirmations = await this.storeKept(input, kept);

    return this.toBranchUpdate(input, {
      attempts,
      kept,
      storedAffirmations,
    });
  }
}
