import { Inject, Injectable } from "@nestjs/common";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";

import { generatedAffirmationsSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import {
  AFFIRMATION_MAXIMUM_ATTEMPTS,
  AFFIRMATION_RETRY_DELAY,
  AFFIRMATIONS_PER_GRAMMAR,
} from "../../affirmation-graph.constants";
import {
  cleanAffirmationText,
  describeMissingAffirmations,
  retryDelayMilliseconds,
  sumTokenUsage,
  toStoredAffirmations,
} from "../../affirmation-graph.utilities";
import { CandidateReviewService } from "../candidate-review/candidate-review.service";

import type { ModelCall } from "../../../research-graph/research-graph-call.types";
import type {
  CandidateReview,
  RetryDelay,
  StoredAffirmation,
} from "../../affirmation-graph.types";
import type {
  GrammarBranchAttempt,
  GrammarBranchInput,
  GrammarBranchUpdate,
} from "./grammar-branch.types";
import type { TokenUsage } from "@codebase/inference";

/** Writes one grammar's affirmations: generate, validate, retry for the missingLine, then store the kept ones. */
@Injectable()
export class GrammarBranchService {
  // 🏗 Dependency Injection

  constructor(
    private readonly candidateReview: CandidateReviewService,
    private readonly generation: GenerationService,
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    @Inject(AFFIRMATION_RETRY_DELAY)
    private readonly retryDelay: RetryDelay,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Asks the creative tier for affirmations and keeps only as many as are still wanted. */
  private async generateCandidates(
    input: GrammarBranchInput,
    wanted: number,
  ): Promise<{ call: ModelCall; candidates: string[]; usage: TokenUsage }> {
    const messages = this.prompts.affirmationsGenerateAffirmations({
      documentAnalysis: input.documentAnalysis,
      facets: input.facets,
      grammar: input.grammar,
      subject: input.subject,
    });
    const result = await this.inference.generateStructured(
      "creative",
      generatedAffirmationsSchema,
      messages,
    );

    // A text that cleans to nothing is dropped and counts toward the missingLine.
    const candidates = result.output.affirmations
      .map((written) => cleanAffirmationText(written))
      .filter((text) => text !== "")
      .slice(0, wanted);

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

  /** Has both validators judge each candidate, in order. */
  private async reviewCandidates(
    input: GrammarBranchInput,
    attempt: number,
    candidates: readonly string[],
  ): Promise<CandidateReview[]> {
    const reviews: CandidateReview[] = [];

    for (const text of candidates) {
      reviews.push(
        await this.candidateReview.reviewCandidate({
          attempt,
          document: input.document,
          grammar: input.grammar,
          subject: input.subject,
          text,
        }),
      );
    }

    return reviews;
  }

  /** Stores the kept texts for the grammar in one call and returns them with their ids, ranks and facets. */
  private async storeKept(
    input: GrammarBranchInput,
    texts: readonly string[],
  ): Promise<StoredAffirmation[]> {
    if (texts.length === 0) {
      return [];
    }

    const ids = await this.generation.addAffirmations(
      { subjectId: input.subjectId, subjectType: input.subjectType },
      input.threadId,
      { grammarId: input.grammar.id, texts: [...texts] },
    );

    return toStoredAffirmations({
      facets: input.facets,
      grammarId: input.grammar.id,
      ids,
      texts,
    });
  }

  /** One attempt: generate, then have both validators judge what was kept of it. */
  private async writeAttempt(
    input: GrammarBranchInput,
    attempt: number,
    keptCount: number,
  ): Promise<GrammarBranchAttempt> {
    const wanted = AFFIRMATIONS_PER_GRAMMAR - keptCount;
    const generated = await this.generateCandidates(input, wanted);
    const judged = await this.reviewCandidates(
      input,
      attempt,
      generated.candidates,
    );
    const passed = judged
      .filter(({ review }) => review.passed)
      .map(({ review }) => review.text);
    // A short attempt is a failure too, so the missingLine is recorded with the rejections.
    const missingLine =
      generated.candidates.length < wanted
        ? [
            describeMissingAffirmations(
              input.grammar,
              generated.candidates.length,
              wanted,
            ),
          ]
        : [];

    return {
      calls: [generated.call, ...judged.flatMap(({ calls }) => calls)],
      failures: [...judged.flatMap(({ failures }) => failures), ...missingLine],
      passed,
      rejectedCount: generated.candidates.length - passed.length,
      reviews: judged.map(({ review }) => review),
      usages: [generated.usage, ...judged.flatMap(({ usages }) => usages)],
    };
  }

  // 🌎 Public Methods

  /** Writes one grammar until it has its affirmations or runs out of attempts, stores the kept ones and reports how it went. */
  async writeGrammar(input: GrammarBranchInput): Promise<GrammarBranchUpdate> {
    const kept: string[] = [];
    const attempts: GrammarBranchAttempt[] = [];
    let attempt = 0;

    while (
      attempt < AFFIRMATION_MAXIMUM_ATTEMPTS &&
      kept.length < AFFIRMATIONS_PER_GRAMMAR
    ) {
      attempt += 1;

      if (attempt > 1) {
        await this.retryDelay(retryDelayMilliseconds(attempt - 1));
      }

      const result = await this.writeAttempt(input, attempt, kept.length);

      kept.push(...result.passed);
      attempts.push(result);
    }

    const storedAffirmations = await this.storeKept(input, kept);

    return {
      modelCalls: attempts.flatMap(({ calls }) => calls),
      outcomes: [
        {
          attempts: attempt,
          exhausted: kept.length < AFFIRMATIONS_PER_GRAMMAR,
          grammarId: input.grammar.id,
          grammarIndex: input.grammarIndex,
          keptCount: kept.length,
          rejectedCount: attempts.reduce(
            (total, { rejectedCount }) => total + rejectedCount,
            0,
          ),
        },
      ],
      reviews: attempts.flatMap(({ reviews }) => reviews),
      storedAffirmations,
      tokenUsage: sumTokenUsage(attempts.flatMap(({ usages }) => usages)),
      validationFailures: attempts.flatMap(({ failures }) => failures),
    };
  }
}
