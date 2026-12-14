import { Inject, Injectable } from "@nestjs/common";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";

import {
  generatedAffirmationsSchema,
  rewrittenAffirmationSchema,
} from "../../../prompt/prompt.constants";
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

import { pendingFacets } from "./grammar-branch.utilities";

import type {
  CandidateReview,
  RetryDelay,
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

/** Writes one grammar's affirmations, or rewrites one clashing line, with one loop: generate, validate, retry, then store the kept texts. */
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
    pending: readonly PendingFacet[],
  ): Promise<GeneratedCandidates> {
    const messages = this.prompts.affirmationsGenerateAffirmations({
      documentAnalysis: input.documentAnalysis,
      facets: pending.map(({ facet }) => facet),
      grammar: input.grammar,
      subject: input.subject,
    });
    const result = await this.inference.generateStructured(
      "creative",
      generatedAffirmationsSchema,
      { input: messages, signal: input.signal },
    );

    // The facet is fixed by position before a text that cleans to nothing is dropped, so the drop leaves a shortfall.
    const candidates = pending.flatMap(({ facet, index }, position) => {
      const text = cleanAffirmationText(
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

  /** Asks the creative tier to rewrite the clashing line from its assigned facet; the candidate names the facet the model wrote from. */
  private async generateRewrite(
    input: ClashRewriteInput,
  ): Promise<GeneratedCandidates> {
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
    const text = cleanAffirmationText(result.output.affirmation);

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage: "rewrite_affirmation",
        tier: "creative",
        usage: result.usage,
      },
      // A rewrite has one line and no facet position, so the index is not read.
      candidates:
        text === ""
          ? []
          : [{ facetIndex: 0, facetName: result.output.facetName, text }],
      usage: result.usage,
    };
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
      facetNames: ordered.map(({ facetName }) => facetName),
      grammarId: input.grammar.id,
      ids,
      texts,
    });
  }

  /** One attempt: generate, then have both validators judge what was kept of it. */
  private async writeAttempt(
    loop: WriteLoop,
    attempt: number,
    kept: readonly WrittenAffirmation[],
  ): Promise<GrammarBranchAttempt> {
    const wanted = loop.wanted(kept);
    const generated = await loop.generate(kept);
    const judged = await this.reviewCandidates(
      loop.context,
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
              loop.context.grammar,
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

  /** Attempts until nothing more is wanted, the attempts run out or the run aborts, waiting between them; a throw is recorded as the failure when the loop describes one and the run has not aborted. */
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
        await this.retryDelay(retryDelayMilliseconds(attempts.length));
      }

      try {
        const result = await this.writeAttempt(loop, attempts.length + 1, kept);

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

  /** Rewrites one clashing line until a rewrite passes both validators and updates its row; keeps the line when none does or a model call fails. */
  async rewriteLine(input: ClashRewriteInput): Promise<ClashRewriteUpdate> {
    const { attempts, failure, kept } = await this.writeUntilDone({
      context: input,
      describeFailure: (error) =>
        `Rewrite of '${input.replacing.text}' failed: ${error instanceof Error ? error.message : String(error)}`,
      generate: async () => this.generateRewrite(input),
      wanted: (passed) => (passed.length === 0 ? 1 : 0),
    });
    const [rewrite] = kept;

    if (rewrite !== undefined) {
      await this.generation.updateText(input.replacing.id, rewrite.text);
    }

    // The line takes the facet the rewrite named when it is a known one, otherwise keeps its tag.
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
      tokenUsage: sumTokenUsage(attempts.flatMap(({ usages }) => usages)),
      validationFailures: [
        ...attempts.flatMap(({ failures }) => failures),
        ...(failure === undefined ? [] : [failure]),
      ],
    };
  }

  /** Writes one grammar until it has its affirmations or runs out of attempts, stores the kept ones and reports how it went. */
  async writeGrammar(input: GrammarBranchInput): Promise<GrammarBranchUpdate> {
    const { attempts, kept } = await this.writeUntilDone({
      context: input,
      generate: async (passed) =>
        this.generateCandidates(input, pendingFacets(input.facets, passed)),
      wanted: (passed) => pendingFacets(input.facets, passed).length,
    });
    const storedAffirmations = await this.storeKept(input, kept);

    return {
      modelCalls: attempts.flatMap(({ calls }) => calls),
      outcomes: [
        {
          attempts: attempts.length,
          exhausted: pendingFacets(input.facets, kept).length > 0,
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
