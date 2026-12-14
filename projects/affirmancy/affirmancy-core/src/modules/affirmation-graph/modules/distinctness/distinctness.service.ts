import { Inject, Injectable } from "@nestjs/common";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";

import { rewrittenAffirmationSchema } from "../../../prompt/prompt.constants";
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
} from "../../affirmation-graph.utilities";
import { CandidateReviewService } from "../candidate-review/candidate-review.service";

import {
  describeRewriteFailure,
  facetNameAfterRewrite,
} from "./distinctness.utilities";

import type { ModelCall } from "../../../research-graph/research-graph-call.types";
import type { RetryDelay } from "../../affirmation-graph.types";
import type {
  ClashRewriteAttempt,
  ClashRewriteInput,
  ClashRewriteUpdate,
} from "./distinctness.types";

/** Rewrites one clashing line: asks for a new text, has both validators judge it, and updates the stored row when one passes. */
@Injectable()
export class DistinctnessService {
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

  /** Whether another try may start: none passed yet, tries remain, and the run has not aborted. */
  private canAttempt(
    input: ClashRewriteInput,
    attempt: number,
    passedText: string | undefined,
  ): boolean {
    return (
      passedText === undefined &&
      attempt < AFFIRMATION_MAXIMUM_ATTEMPTS &&
      !input.signal?.aborted
    );
  }

  /** One try: asks the creative tier for a rewrite, then has both validators judge it. */
  private async rewriteAttempt(
    input: ClashRewriteInput,
    attempt: number,
  ): Promise<ClashRewriteAttempt> {
    const messages = this.prompts.affirmationsRewriteAffirmation({
      affirmations: input.affirmations,
      assignedFacetName: input.assignedFacetName,
      avoid: input.avoid,
      documentAnalysis: input.documentAnalysis,
      facets: input.facets,
      facetUsage: input.facetUsage,
      grammar: input.grammar,
      replacing: input.replacing.text,
      subject: input.subject,
    });
    const result = await this.inference.generateStructured(
      "creative",
      rewrittenAffirmationSchema,
      { input: messages, signal: input.signal },
    );
    const call: ModelCall = {
      answer: JSON.stringify(result.output),
      messages,
      stage: "rewrite_affirmation",
      tier: "creative",
      usage: result.usage,
    };
    const text = cleanAffirmationText(result.output.affirmation);

    if (text === "") {
      return {
        calls: [call],
        facetName: undefined,
        failures: [describeMissingAffirmations(input.grammar, 0, 1)],
        passedText: undefined,
        reviews: [],
        usages: [result.usage],
      };
    }

    const review = await this.candidateReview.reviewCandidate({
      attempt,
      document: input.document,
      grammar: input.grammar,
      signal: input.signal,
      subject: input.subject,
      text,
    });

    return {
      calls: [call, ...review.calls],
      facetName: result.output.facetName,
      failures: review.failures,
      passedText: review.review.passed ? text : undefined,
      reviews: [review.review],
      usages: [result.usage, ...review.usages],
    };
  }

  /** Tries rewrites until one passes, tries run out, or a model call fails. */
  private async rewriteUntilPassed(input: ClashRewriteInput): Promise<{
    attempts: ClashRewriteAttempt[];
    failure: string | undefined;
    passedText: string | undefined;
    writtenFacetName: string | undefined;
  }> {
    const attempts: ClashRewriteAttempt[] = [];
    let passedText: string | undefined;
    let writtenFacetName: string | undefined;
    let attempt = 0;
    let failure: string | undefined;

    while (
      failure === undefined &&
      this.canAttempt(input, attempt, passedText)
    ) {
      attempt += 1;

      if (attempt > 1) {
        await this.retryDelay(retryDelayMilliseconds(attempt - 1));
      }

      const result = await this.tryRewriteAttempt(input, attempt);

      if (typeof result === "string") {
        failure = result;
      } else {
        attempts.push(result);
        passedText = result.passedText;
        writtenFacetName = result.facetName;
      }
    }

    return { attempts, failure, passedText, writtenFacetName };
  }

  /** One try, or its failure line when a model call throws; an aborted run rethrows. */
  private async tryRewriteAttempt(
    input: ClashRewriteInput,
    attempt: number,
  ): Promise<ClashRewriteAttempt | string> {
    try {
      return await this.rewriteAttempt(input, attempt);
    } catch (error) {
      if (input.signal?.aborted) {
        throw error;
      }

      return describeRewriteFailure(input.replacing.text, error);
    }
  }

  // 🌎 Public Methods

  /** Rewrites one line until a rewrite passes both validators; keeps the line when none does or a model call fails. */
  async rewriteClash(input: ClashRewriteInput): Promise<ClashRewriteUpdate> {
    const { attempts, failure, passedText, writtenFacetName } =
      await this.rewriteUntilPassed(input);

    const facetName = facetNameAfterRewrite(
      input.facets,
      writtenFacetName,
      input.replacing.facetName,
    );

    if (passedText !== undefined) {
      await this.generation.updateText(input.replacing.id, passedText);
    }

    return {
      modelCalls: attempts.flatMap(({ calls }) => calls),
      reviews: attempts.flatMap(({ reviews }) => reviews),
      rewrittenCount: passedText === undefined ? 0 : 1,
      storedAffirmations:
        passedText === undefined
          ? []
          : [
              {
                ...input.replacing,
                text: passedText,
                ...(facetName === undefined ? {} : { facetName }),
              },
            ],
      tokenUsage: sumTokenUsage(attempts.flatMap(({ usages }) => usages)),
      validationFailures: [
        ...attempts.flatMap(({ failures }) => failures),
        ...(failure === undefined ? [] : [failure]),
      ],
    };
  }
}
