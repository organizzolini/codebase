import { END, START, StateGraph } from "@langchain/langgraph";
import { Inject, Injectable } from "@nestjs/common";
import { DataSource, In } from "typeorm";

import {
  GenerationService,
  GrammaticalCombination,
  GrammaticalCombinationExample,
  Subject,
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
import { ResearchService } from "../research/research.service";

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
  DocumentStep,
  ValidationStep,
} from "./affirmation-graph-node.types";
import type {
  AffirmationGraphOptions,
  AffirmationGraphRun,
  GrammarCombination,
  RetryDelay,
  Verdict,
} from "./affirmation-graph.types";
import type { InferenceResult, TokenUsage } from "@codebase/inference";

/**
 * The whole affirmation pipeline as one LangGraph graph: the Python pipeline's
 * `search_sources`, `analyze_sources`, `generate_document`,
 * `analyze_document`, then for each grammatical combination `generate_affirmations`
 * and the grammar and subject validators, retried up to six attempts with
 * exponential backoff. Everything it makes is stored under one new run.
 */
@Injectable()
export class AffirmationGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly generation: GenerationService,
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    private readonly research: ResearchService,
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

  /** Asks the validator tier whether one affirmation meets one criterion, and stores the verdict. */
  private async validate({
    affirmation,
    combination,
    criterion,
    state,
  }: ValidationStep): Promise<Verdict> {
    const messages =
      criterion === "grammar"
        ? this.prompts.affirmationsValidateAffirmation({
            affirmationText: affirmation.text,
            grammar: combination,
          })
        : this.prompts.affirmationsValidateAffirmationSubject({
            affirmationText: affirmation.text,
            document: state.document,
            subject: state.subject,
          });
    const result = await this.inference.generateStructured(
      "validator",
      validationResultSchema,
      messages,
    );

    await this.researchGraph.recordCall({
      runId: state.runId,
      stage: criterion === "grammar" ? "validate_grammar" : "validate_subject",
      tier: "validator",
      usage: result.usage,
    });
    await this.generation.addValidation(affirmation.id, {
      attempt: state.attempt,
      criterion,
      reason: result.output.reason ?? null,
      valid: result.output.valid,
    });

    return {
      reason: result.output.reason,
      usage: result.usage,
      valid: result.output.valid,
    };
  }

  /** Calls the model for text, stores the call, and stores the text as the step's document. */
  private async writeDocument({
    kind,
    messages,
    stage,
    state,
    tier,
  }: DocumentStep): Promise<InferenceResult<string>> {
    const result = await this.inference.generate(tier, messages);

    await this.researchGraph.recordCall({
      runId: state.runId,
      stage,
      tier,
      usage: result.usage,
    });
    await this.generation.addDocument(state.runId, {
      kind,
      text: result.output,
    });

    return result;
  }

  // 🌎 Public Methods

  /** The Python pipeline's `analyze_document`: the analysis the affirmation prompt reads. */
  async analyzeDocument(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      kind: "document_analysis",
      messages: this.prompts.affirmationsAnalyzeDocument({
        document: state.document,
        subject: state.subject,
      }),
      stage: "analyze_document",
      state,
      tier: "analytical",
    });

    return { documentAnalysis: result.output, tokenUsage: result.usage };
  }

  /** The Python pipeline's `analyze_sources`: a research brief from the pages. */
  async analyzeSources(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      kind: "source_analysis",
      messages: this.prompts.affirmationsAnalyzeSources({
        sources: state.sources,
        subject: state.subject,
      }),
      stage: "analyze_sources",
      state,
      tier: "analytical",
    });

    return { sourceAnalysis: result.output, tokenUsage: result.usage };
  }

  /**
   * Ends the current combination: records how it went and points the graph at
   * the next one with its per-combination counters reset.
   */
  finishCombination(state: AffirmationGraphState): AffirmationGraphUpdate {
    const combination = currentCombination(state);

    return {
      attempt: 0,
      attemptPassed: false,
      candidates: [],
      combinationIndex: state.combinationIndex + 1,
      keptCount: 0,
      outcomes: [
        {
          attempts: state.attempt,
          combinationId: combination.id,
          exhausted: !state.attemptPassed,
          keptCount: state.keptCount,
          rejectedCount: state.rejectedCount,
        },
      ],
      rejectedCount: 0,
    };
  }

  /**
   * The Python pipeline's `generate_affirmations` for one attempt at the current
   * combination: waits out the backoff after a failed attempt, asks the
   * creative tier for affirmations, and stores each at the next position.
   */
  async generateAffirmations(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const combination = currentCombination(state);

    if (state.attempt > 0) {
      await this.retryDelay(retryDelayMilliseconds(state.attempt));
    }

    const result = await this.inference.generateStructured(
      "creative",
      generatedAffirmationsSchema,
      this.prompts.affirmationsGenerateAffirmations({
        documentAnalysis: state.documentAnalysis,
        grammar: combination,
        subject: state.subject,
      }),
    );

    await this.researchGraph.recordCall({
      runId: state.runId,
      stage: "generate_affirmations",
      tier: "creative",
      usage: result.usage,
    });

    // The prompt asks for a full set, but only the missing ones are used, so
    // kept ones never pass the target; a text that cleans to nothing is dropped.
    const storedBefore = state.keptCount + state.rejectedCount;
    const usable = result.output.affirmations
      .map((written) => cleanAffirmationText(written))
      .filter((text) => text !== "")
      .slice(0, AFFIRMATIONS_PER_COMBINATION - state.keptCount);
    const candidates = await Promise.all(
      usable.map(async (text, offset) => {
        const id = await this.generation.addAffirmation(state.runId, {
          grammaticalCombinationId: combination.id,
          position: storedBefore + offset + 1,
          text,
        });

        return { id, text };
      }),
    );

    return {
      attempt: state.attempt + 1,
      candidates,
      tokenUsage: result.usage,
    };
  }

  /** The Python pipeline's `generate_document`: the reference document, from the source analysis. */
  async generateDocument(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      kind: "affirmations",
      messages: this.prompts.affirmationsGenerateDocument({
        sourceAnalysis: state.sourceAnalysis,
        subject: state.subject,
      }),
      stage: "generate_document",
      state,
      tier: "generative",
    });

    return { document: result.output, tokenUsage: result.usage };
  }

  /**
   * Researches the subject and writes affirmations for every grammatical
   * combination (or the chosen ones) under a new run of kind `affirmations`.
   * Fails before a run exists when SearxNG is down, the subject is unknown or
   * a chosen combination is. Afterwards a failure marks the run failed, keeps
   * what it stored, and is rethrown. A combination that uses all six
   * attempts is reported as exhausted; the run still completes.
   */
  async run(
    subjectId: string,
    options: AffirmationGraphOptions = {},
  ): Promise<AffirmationGraphRun> {
    await this.research.requireSearxng();

    const subject = await this.dataSource.getRepository(Subject).findOneOrFail({
      relations: { category: true },
      where: { id: subjectId },
    });
    const combinations = await this.loadCombinations(options.combinationIds);
    const runId = await this.generation.createRun({
      kind: "affirmations",
      subjectId,
    });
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
      .addNode(nodes.finishCombination, (state) =>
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
      .compile();

    try {
      const state = await graph.invoke(
        { combinations, runId, subject },
        { recursionLimit: recursionLimitFor(combinations.length) },
      );

      await this.generation.completeRun(runId);

      return {
        outcomes: state.outcomes,
        runId,
        tokenUsage: state.tokenUsage,
        validationFailures: state.validationFailures,
      };
    } catch (error) {
      await this.researchGraph.failRun(runId, error);
      throw error;
    }
  }

  /**
   * Checks the latest attempt's affirmations against the grammar and the
   * subject, one affirmation after another, and stores every verdict. The
   * combination is complete once its kept affirmations reach the target.
   */
  async validateAffirmations(
    state: AffirmationGraphState,
  ): Promise<AffirmationGraphUpdate> {
    const combination = currentCombination(state);
    const failures: string[] = [];
    const usages: TokenUsage[] = [];
    let kept = 0;

    for (const candidate of state.candidates) {
      const grammar = await this.validate({
        affirmation: candidate,
        combination,
        criterion: "grammar",
        state,
      });
      const subject = await this.validate({
        affirmation: candidate,
        combination,
        criterion: "subject",
        state,
      });

      for (const verdict of [grammar, subject]) {
        usages.push(verdict.usage);

        if (!verdict.valid) {
          failures.push(
            describeValidationFailure(
              combination,
              candidate.text,
              verdict.reason,
            ),
          );
        }
      }

      kept += grammar.valid && subject.valid ? 1 : 0;
    }

    const wanted = AFFIRMATIONS_PER_COMBINATION - state.keptCount;

    return {
      attemptPassed: state.keptCount + kept >= AFFIRMATIONS_PER_COMBINATION,
      keptCount: state.keptCount + kept,
      rejectedCount: state.rejectedCount + state.candidates.length - kept,
      tokenUsage: sumTokenUsage(usages),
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
