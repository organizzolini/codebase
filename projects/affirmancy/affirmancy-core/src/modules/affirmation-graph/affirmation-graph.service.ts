import { END, START, StateGraph } from "@langchain/langgraph";
import { Inject, Injectable } from "@nestjs/common";
import { DataSource, In } from "typeorm";

import {
  GenerationService,
  GrammaticalCombination,
  GrammaticalCombinationExample,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import {
  generatedAffirmationsSchema,
  validationResultSchema,
} from "../prompt/prompt.constants";
import { PromptService } from "../prompt/prompt.service";
import { SEARCH_SOURCES_NODE } from "../research-graph/research-graph.constants";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { invokeThread } from "../research-graph/research-graph.utilities";

import {
  AFFIRMATION_GRAPH_NODES,
  AFFIRMATION_GRAPH_STATE,
  AFFIRMATION_MAXIMUM_ATTEMPTS,
  AFFIRMATION_RETRY_DELAY,
  AFFIRMATIONS_PER_COMBINATION,
} from "./affirmation-graph.constants";
import {
  cleanAffirmationText,
  currentCombination,
  describeMissingAffirmations,
  describeValidationFailure,
  recursionLimitFor,
  retryDelayMilliseconds,
  sumTokenUsage,
  toGrammarCombination,
} from "./affirmation-graph.utilities";

import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
  DocumentResult,
  DocumentStep,
  ValidationStep,
} from "./affirmation-graph-node.types";
import type {
  AffirmationGraphOptions,
  AffirmationGraphRun,
  CandidateReview,
  GrammarCombination,
  RetryDelay,
  Verdict,
} from "./affirmation-graph.types";

/**
 * The whole affirmation pipeline as one LangGraph graph: the Python pipeline's
 * `search_sources`, `analyze_sources`, `generate_document`,
 * `analyze_document`, then for each grammatical combination `generate_affirmations`
 * and the grammar and subject validators, retried up to six attempts with
 * exponential backoff. The whole run is saved as LangGraph checkpoints under
 * one thread; only the affirmations that passed both validators are stored.
 */
@Injectable()
export class AffirmationGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly generation: GenerationService,
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    private readonly researchGraph: ResearchGraphService,
    @Inject(AFFIRMATION_RETRY_DELAY)
    private readonly retryDelay: RetryDelay,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(AffirmationGraphService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Loads the combinations to write for, each with its axis values and examples. */
  private async loadCombinations(
    combinationIds: readonly string[] | undefined,
  ): Promise<GrammarCombination[]> {
    if (combinationIds?.length === 0) {
      throw new Error("No grammatical combination was chosen to write for");
    }

    const rows = await this.dataSource
      .getRepository(GrammaticalCombination)
      .find({
        order: { id: "ASC" },
        relations: {
          aspect: true,
          deixis: true,
          form: true,
          mood: true,
          number: true,
          person: true,
          polarity: true,
          tense: true,
          voice: true,
        },
        where:
          combinationIds === undefined ? {} : { id: In([...combinationIds]) },
      });
    const found = new Set(rows.map(({ id }) => id));
    const missing = (combinationIds ?? []).filter((id) => !found.has(id));

    if (missing.length > 0 || rows.length === 0) {
      throw new Error(
        missing.length > 0
          ? `Unknown grammatical combination ids: ${missing.join(", ")}`
          : "There are no grammatical combinations",
      );
    }

    const examples = await this.dataSource
      .getRepository(GrammaticalCombinationExample)
      .find({
        order: { position: "ASC" },
        relations: { parent: true },
        where: { parent: { id: In(rows.map(({ id }) => id)) } },
      });

    return rows.map((row) =>
      toGrammarCombination(
        row,
        examples
          .filter(({ parent }) => parent.id === row.id)
          .map(({ text }) => text),
      ),
    );
  }

  /** Has both validators judge one written affirmation. */
  private async reviewCandidate(
    state: AffirmationGraphState,
    combination: GrammarCombination,
    text: string,
  ): Promise<CandidateReview> {
    const grammar = await this.validate({
      combination,
      criterion: "grammar",
      state,
      text,
    });
    const subject = await this.validate({
      combination,
      criterion: "subject",
      state,
      text,
    });
    const verdicts = [grammar, subject];

    return {
      calls: verdicts.map((verdict) => verdict.call),
      failures: verdicts
        .filter((verdict) => !verdict.valid)
        .map((verdict) =>
          describeValidationFailure(combination, text, verdict.reason),
        ),
      review: {
        attempt: state.attempt,
        combinationId: combination.id,
        grammar: { reason: grammar.reason ?? null, valid: grammar.valid },
        passed: grammar.valid && subject.valid,
        subject: { reason: subject.reason ?? null, valid: subject.valid },
        text,
      },
      usages: verdicts.map((verdict) => verdict.usage),
    };
  }

  /** Asks the validator tier whether one affirmation meets one criterion. */
  private async validate({
    combination,
    criterion,
    state,
    text,
  }: ValidationStep): Promise<Verdict> {
    const messages =
      criterion === "grammar"
        ? this.prompts.affirmationsValidateAffirmation({
            affirmationText: text,
            grammar: combination,
          })
        : this.prompts.affirmationsValidateAffirmationSubject({
            affirmationText: text,
            document: state.document,
            subject: state.subject,
          });
    const result = await this.inference.generateStructured(
      "validator",
      validationResultSchema,
      messages,
    );

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage:
          criterion === "grammar" ? "validate_grammar" : "validate_subject",
        tier: "validator",
        usage: result.usage,
      },
      reason: result.output.reason,
      usage: result.usage,
      valid: result.output.valid,
    };
  }

  /** Calls the model for text and keeps the call. */
  private async writeDocument({
    messages,
    stage,
    tier,
  }: DocumentStep): Promise<DocumentResult> {
    const result = await this.inference.generate(tier, messages);

    return {
      call: {
        answer: result.output,
        messages,
        stage,
        tier,
        usage: result.usage,
      },
      text: result.output,
    };
  }

  // 🌎 Public Methods

  /** The Python pipeline's `analyze_document`: the analysis the affirmation prompt reads. */
  async analyzeDocument(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      messages: this.prompts.affirmationsAnalyzeDocument({
        document: state.document,
        subject: state.subject,
      }),
      stage: "analyze_document",
      tier: "analytical",
    });

    return {
      documentAnalysis: result.text,
      modelCalls: [result.call],
      tokenUsage: result.call.usage,
    };
  }

  /** The Python pipeline's `analyze_sources`: a research brief from the pages. */
  async analyzeSources(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      messages: this.prompts.affirmationsAnalyzeSources({
        sources: state.sources,
        subject: state.subject,
      }),
      stage: "analyze_sources",
      tier: "analytical",
    });

    return {
      modelCalls: [result.call],
      sourceAnalysis: result.text,
      tokenUsage: result.call.usage,
    };
  }

  /**
   * Ends the current combination: stores the affirmations that passed, records
   * how it went and points the graph at the next one with its per-combination
   * counters reset.
   */
  async finishCombination(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const combination = currentCombination(state);

    if (state.keptTexts.length > 0) {
      await this.generation.addAffirmations(state.subjectId, state.threadId, {
        grammaticalCombinationId: combination.id,
        texts: state.keptTexts,
      });
    }

    return {
      attempt: 0,
      attemptPassed: false,
      candidates: [],
      combinationIndex: state.combinationIndex + 1,
      keptTexts: [],
      outcomes: [
        {
          attempts: state.attempt,
          combinationId: combination.id,
          exhausted: !state.attemptPassed,
          keptCount: state.keptTexts.length,
          rejectedCount: state.rejectedCount,
        },
      ],
      rejectedCount: 0,
    };
  }

  /**
   * One attempt at the current combination: waits out any backoff and asks
   * the creative tier; nothing is stored until the validators have judged it.
   */
  async generateAffirmations(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const combination = currentCombination(state);

    if (state.attempt > 0) {
      await this.retryDelay(retryDelayMilliseconds(state.attempt));
    }

    const messages = this.prompts.affirmationsGenerateAffirmations({
      documentAnalysis: state.documentAnalysis,
      grammar: combination,
      subject: state.subject,
    });
    const result = await this.inference.generateStructured(
      "creative",
      generatedAffirmationsSchema,
      messages,
    );

    // The prompt asks for a full set, but only the missing ones are used, so
    // kept ones never pass the target; a text that cleans to nothing is dropped.
    const candidates = result.output.affirmations
      .map((written) => cleanAffirmationText(written))
      .filter((text) => text !== "")
      .slice(0, AFFIRMATIONS_PER_COMBINATION - state.keptTexts.length);

    return {
      attempt: state.attempt + 1,
      candidates,
      modelCalls: [
        {
          answer: JSON.stringify(result.output),
          messages,
          stage: "generate_affirmations",
          tier: "creative",
          usage: result.usage,
        },
      ],
      tokenUsage: result.usage,
    };
  }

  /** The Python pipeline's `generate_document`: the reference document, from the source analysis. */
  async generateDocument(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      messages: this.prompts.affirmationsGenerateDocument({
        sourceAnalysis: state.sourceAnalysis,
        subject: state.subject,
      }),
      stage: "generate_document",
      tier: "generative",
    });

    return {
      document: result.text,
      modelCalls: [result.call],
      tokenUsage: result.call.usage,
    };
  }

  /**
   * Researches and writes affirmations for each combination as one run, saved
   * as checkpoints under a new thread. A failure leaves as a `RunFailedError`
   * carrying the thread id; LangGraph records it on the thread as an error.
   */
  async run(
    subjectId: string,
    options: AffirmationGraphOptions = {},
  ): Promise<AffirmationGraphRun> {
    const { checkpointer, configuration, subject, threadId } =
      await this.researchGraph.beginRun(subjectId, "affirmations");
    const combinations = await this.loadCombinations(options.combinationIds);
    // A combination loops until it passes, runs out of attempts, or none are left.
    const nodes = AFFIRMATION_GRAPH_NODES;

    const graph = new StateGraph(AFFIRMATION_GRAPH_STATE)
      .addNode(SEARCH_SOURCES_NODE, async (state) =>
        this.researchGraph.searchSources(state),
      )
      .addNode(nodes.analyzeSources, async (state) =>
        this.analyzeSources(state),
      )
      .addNode(nodes.generateDocument, async (state) =>
        this.generateDocument(state),
      )
      .addNode(nodes.analyzeDocument, async (state) =>
        this.analyzeDocument(state),
      )
      .addNode(nodes.generateAffirmations, async (state) =>
        this.generateAffirmations(state),
      )
      .addNode(nodes.validateAffirmations, async (state) =>
        this.validateAffirmations(state),
      )
      .addNode(nodes.finishCombination, async (state) =>
        this.finishCombination(state),
      )
      .addEdge(START, SEARCH_SOURCES_NODE)
      .addEdge(SEARCH_SOURCES_NODE, nodes.analyzeSources)
      .addEdge(nodes.analyzeSources, nodes.generateDocument)
      .addEdge(nodes.generateDocument, nodes.analyzeDocument)
      .addConditionalEdges(
        nodes.analyzeDocument,
        (state) =>
          state.combinations.length > 0 ? nodes.generateAffirmations : END,
        [nodes.generateAffirmations, END],
      )
      .addEdge(nodes.generateAffirmations, nodes.validateAffirmations)
      .addConditionalEdges(
        nodes.validateAffirmations,
        (state) =>
          state.attemptPassed || state.attempt >= AFFIRMATION_MAXIMUM_ATTEMPTS
            ? nodes.finishCombination
            : nodes.generateAffirmations,
        [nodes.finishCombination, nodes.generateAffirmations],
      )
      .addConditionalEdges(
        nodes.finishCombination,
        (state) =>
          state.combinationIndex < state.combinations.length
            ? nodes.generateAffirmations
            : END,
        [nodes.generateAffirmations, END],
      )
      .compile({ checkpointer });
    const state = await invokeThread(threadId, async () =>
      graph.invoke(
        { combinations, subject, subjectId, threadId },
        {
          ...configuration,
          recursionLimit: recursionLimitFor(combinations.length),
        },
      ),
    );

    return {
      outcomes: state.outcomes,
      threadId,
      tokenUsage: state.tokenUsage,
      validationFailures: state.validationFailures,
    };
  }

  /**
   * Checks the latest attempt's affirmations against grammar and subject;
   * complete once enough are kept.
   */
  async validateAffirmations(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const combination = currentCombination(state);
    const candidates: CandidateReview[] = [];

    for (const text of state.candidates) {
      candidates.push(await this.reviewCandidate(state, combination, text));
    }

    const kept = candidates
      .filter(({ review }) => review.passed)
      .map(({ review }) => review.text);
    const keptTexts = [...state.keptTexts, ...kept];
    const wanted = AFFIRMATIONS_PER_COMBINATION - state.keptTexts.length;
    const failures = candidates.flatMap((candidate) => candidate.failures);

    return {
      attemptPassed: keptTexts.length >= AFFIRMATIONS_PER_COMBINATION,
      keptTexts,
      modelCalls: candidates.flatMap((candidate) => candidate.calls),
      rejectedCount:
        state.rejectedCount + state.candidates.length - kept.length,
      reviews: candidates.map((candidate) => candidate.review),
      tokenUsage: sumTokenUsage(
        candidates.flatMap((candidate) => candidate.usages),
      ),
      validationFailures:
        state.candidates.length < wanted
          ? [
              ...failures,
              describeMissingAffirmations(
                combination,
                state.candidates.length,
                wanted,
              ),
            ]
          : failures,
    };
  }
}
