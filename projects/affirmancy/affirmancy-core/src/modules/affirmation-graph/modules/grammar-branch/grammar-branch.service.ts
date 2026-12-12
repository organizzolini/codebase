import { Inject, Injectable } from "@nestjs/common";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";

import { generatedAffirmationsSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import {
  AFFIRMATION_MAXIMUM_ATTEMPTS,
  AFFIRMATION_RETRY_DELAY,
} from "../../affirmation-graph.constants";
import {
  cleanAffirmationText,
  describeMissingAffirmations,
  retryDelayMilliseconds,
  sumTokenUsage,
  toStoredAffirmations,
} from "../../affirmation-graph.utilities";
import { CandidateReviewService } from "../candidate-review/candidate-review.service";

import { pendingFacetIndexes } from "./grammar-branch.utilities";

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
  WrittenAffirmation,
} from "./grammar-branch.types";
import type { TokenUsage } from "@codebase/inference";

/** Writes one grammar's affirmations: generate, validate, retry only the facets that did not pass, then store the kept ones. */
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

  /** Asks the creative tier for one affirmation per pending facet and ties each answer to the facet it was requested for. */
  private async generateCandidates(
    input: GrammarBranchInput,
    pendingIndexes: readonly number[],
  ): Promise<{
    call: ModelCall;
    candidates: WrittenAffirmation[];
    usage: TokenUsage;
  }> {
    const messages = this.prompts.affirmationsGenerateAffirmations({
      documentAnalysis: input.documentAnalysis,
      facets: pendingIndexes.flatMap((index) => input.facets.at(index) ?? []),
      grammar: input.grammar,
      subject: input.subject,
    });
    const result = await this.inference.generateStructured(
      "creative",
      generatedAffirmationsSchema,
      messages,
    );

    // The facet is fixed by position before a text that cleans to nothing is dropped, so the drop leaves a shortfall.
    const candidates = result.output.affirmations
      .slice(0, pendingIndexes.length)
      .flatMap((written, position) => {
        const text = cleanAffirmationText(written);
        const facetIndex = pendingIndexes.at(position);

        return text === "" || facetIndex === undefined
          ? []
          : [{ facetIndex, text }];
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

  /** Has both validators judge each candidate, in order. */
  private async reviewCandidates(
    input: GrammarBranchInput,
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
          subject: input.subject,
          text,
        }),
      );
    }

    return reviews;
  }

  /** Stores the kept lines in the grammar's facet order in one call and returns them with their ids, ranks and facets. */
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

    return toStoredAffirmations({
      facetNames: ordered.map(
        ({ facetIndex }) => input.facets.at(facetIndex)?.name ?? "",
      ),
      grammarId: input.grammar.id,
      ids,
      texts,
    });
  }

  /** One attempt: generate, then have both validators judge what was kept of it. */
  private async writeAttempt(
    input: GrammarBranchInput,
    attempt: number,
    pendingIndexes: readonly number[],
  ): Promise<GrammarBranchAttempt> {
    const wanted = pendingIndexes.length;
    const generated = await this.generateCandidates(input, pendingIndexes);
    const judged = await this.reviewCandidates(
      input,
      attempt,
      generated.candidates,
    );
    const passed = generated.candidates.filter(
      (_candidate, position) => judged.at(position)?.review.passed === true,
    );
    // A short attempt is a failure too, so the shortfall is recorded with the rejections.
    const shortfall =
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
      failures: [...judged.flatMap(({ failures }) => failures), ...shortfall],
      passed,
      rejectedCount: generated.candidates.length - passed.length,
      reviews: judged.map(({ review }) => review),
      usages: [generated.usage, ...judged.flatMap(({ usages }) => usages)],
    };
  }

  // 🌎 Public Methods

  /** Writes one grammar until it has its affirmations or runs out of attempts, stores the kept ones and reports how it went. */
  async writeGrammar(input: GrammarBranchInput): Promise<GrammarBranchUpdate> {
    const kept: WrittenAffirmation[] = [];
    const attempts: GrammarBranchAttempt[] = [];
    let attempt = 0;

    while (
      attempt < AFFIRMATION_MAXIMUM_ATTEMPTS &&
      pendingFacetIndexes(input.facets, kept).length > 0
    ) {
      attempt += 1;

      if (attempt > 1) {
        await this.retryDelay(retryDelayMilliseconds(attempt - 1));
      }

      const result = await this.writeAttempt(
        input,
        attempt,
        pendingFacetIndexes(input.facets, kept),
      );

      kept.push(...result.passed);
      attempts.push(result);
    }

    const storedAffirmations = await this.storeKept(input, kept);

    return {
      modelCalls: attempts.flatMap(({ calls }) => calls),
      outcomes: [
        {
          attempts: attempt,
          exhausted: pendingFacetIndexes(input.facets, kept).length > 0,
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
