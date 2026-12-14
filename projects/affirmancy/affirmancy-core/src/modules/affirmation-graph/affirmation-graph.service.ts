import { END, Send, START, StateGraph } from "@langchain/langgraph";
import { Injectable } from "@nestjs/common";
import { In } from "typeorm";

import {
  Grammar,
  GrammarExample,
  InjectRepository,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import {
  distinctnessVerdictSchema,
  writtenFacetsSchema,
} from "../prompt/prompt.constants";
import { PromptService } from "../prompt/prompt.service";
import {
  NO_TOKEN_USAGE,
  SEARCH_SOURCES_NODE,
} from "../research-graph/research-graph.constants";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { invokeThread } from "../research-graph/research-graph.utilities";

import {
  AFFIRMATION_GRAPH_NODES,
  AFFIRMATION_GRAPH_STATE,
  AFFIRMATION_MAXIMUM_CONCURRENCY,
  AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS,
  AFFIRMATIONS_PER_GRAMMAR,
} from "./affirmation-graph.constants";
import {
  assignFacets,
  clashRewriteInputs,
  facetsOfGrammar,
  outcomesInGrammarOrder,
  recursionLimitFor,
  toIdentifiedGrammar,
  toKnownRepeats,
} from "./affirmation-graph.utilities";
import { DistinctnessService } from "./modules/distinctness/distinctness.service";
import {
  describeJudgeFailure,
  findNearDuplicateGroups,
  idOfLabel,
  mergeClashGroups,
  sortInGrammarOrder,
} from "./modules/distinctness/distinctness.utilities";
import { GrammarBranchService } from "./modules/grammar-branch/grammar-branch.service";

import type { ModelCall } from "../research-graph/research-graph-call.types";
import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
  DocumentResult,
  DocumentStep,
} from "./affirmation-graph-node.types";
import type {
  AffirmationGraphOptions,
  AffirmationGraphRun,
  IdentifiedGrammar,
  StoredAffirmation,
} from "./affirmation-graph.types";
import type {
  ClashGroup,
  ClashRewriteInput,
} from "./modules/distinctness/distinctness.types";
import type { GrammarBranchInput } from "./modules/grammar-branch/grammar-branch.types";
import type { SubjectReference } from "@codebase/affirmancy-db";
import type { TokenUsage } from "@codebase/inference";
import type { Repository } from "typeorm";

/**
 * The whole affirmation pipeline as one LangGraph graph: source search, the reference document, facet writing, one parallel branch per grammar, then a distinctness check that rewrites clashing lines for up to three rounds. Its checkpoints are saved under one thread; only affirmations that passed both validators are stored.
 */
@Injectable()
export class AffirmationGraphService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Grammar)
    private readonly grammars: Repository<Grammar>,
    @InjectRepository(GrammarExample)
    private readonly grammarExamples: Repository<GrammarExample>,
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    private readonly researchGraph: ResearchGraphService,
    private readonly grammarBranch: GrammarBranchService,
    private readonly distinctness: DistinctnessService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(AffirmationGraphService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Asks the judge which numbered lines clash and maps its numbers back to ids, dropping unknown ones. */
  private async judgeDistinctness(
    state: AffirmationGraphState,
    lines: readonly StoredAffirmation[],
    signal: AbortSignal | undefined,
  ): Promise<{ call: ModelCall; groups: ClashGroup[]; usage: TokenUsage }> {
    const messages = this.prompts.affirmationsJudgeDistinctness({
      lines,
      subject: state.subject,
    });
    const result = await this.inference.generateStructured(
      "analytical",
      distinctnessVerdictSchema,
      { input: messages, signal },
    );

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage: "check_distinctness",
        tier: "analytical",
        usage: result.usage,
      },
      groups: result.output.groups.map(
        ({ affirmationLabels, keeperLabel, reason }) => ({
          keeperId: idOfLabel(lines, keeperLabel) ?? "",
          memberIds: affirmationLabels.flatMap(
            (label) => idOfLabel(lines, label) ?? [],
          ),
          reason,
        }),
      ),
      usage: result.usage,
    };
  }

  /** Loads the grammars to write for, each with its axis values and examples. */
  private async loadGrammars(
    grammarIds: readonly string[] | undefined,
  ): Promise<IdentifiedGrammar[]> {
    if (grammarIds?.length === 0) {
      throw new Error("No grammar was chosen to write for");
    }

    const rows = await this.grammars.find({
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
      where: grammarIds === undefined ? {} : { id: In([...grammarIds]) },
    });
    const found = new Set(rows.map(({ id }) => id));
    const missing = (grammarIds ?? []).filter((id) => !found.has(id));

    if (missing.length > 0 || rows.length === 0) {
      throw new Error(
        missing.length > 0
          ? `Unknown grammar ids: ${missing.join(", ")}`
          : "There are no grammars",
      );
    }

    const examples = await this.grammarExamples.find({
      order: { rank: "ASC" },
      relations: { parent: true },
      where: { parent: { id: In(rows.map(({ id }) => id)) } },
    });

    return rows.map((row) =>
      toIdentifiedGrammar(
        row,
        examples
          .filter(({ parent }) => parent.id === row.id)
          .map(({ text }) => text),
      ),
    );
  }

  /** The judge's verdict, nothing for no lines, or its failure line when the call fails; an aborted run rethrows. */
  private async tryJudgeDistinctness(
    state: AffirmationGraphState,
    lines: readonly StoredAffirmation[],
    signal: AbortSignal | undefined,
  ): Promise<{
    failure: string | undefined;
    judgment:
      | Awaited<ReturnType<AffirmationGraphService["judgeDistinctness"]>>
      | undefined;
  }> {
    if (lines.length === 0) {
      return { failure: undefined, judgment: undefined };
    }

    try {
      return {
        failure: undefined,
        judgment: await this.judgeDistinctness(state, lines, signal),
      };
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }

      return { failure: describeJudgeFailure(error), judgment: undefined };
    }
  }

  /** Calls the model for text and keeps the call. */
  private async writeDocument({
    messages,
    signal,
    stage,
    tier,
  }: DocumentStep): Promise<DocumentResult> {
    const result = await this.inference.generate(tier, messages, signal);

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
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      messages: this.prompts.affirmationsAnalyzeDocument({
        document: state.document,
        subject: state.subject,
      }),
      signal,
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
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      messages: this.prompts.affirmationsAnalyzeSources({
        sources: state.sources,
        subject: state.subject,
      }),
      signal,
      stage: "analyze_sources",
      tier: "analytical",
    });

    return {
      modelCalls: [result.call],
      sourceAnalysis: result.text,
      tokenUsage: result.call.usage,
    };
  }

  /** The distinctness check: groups clashing lines by a duplicate check, then the judge, and records the groups without rewriting them. */
  async checkDistinctness(
    state: AffirmationGraphState,
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const lines = sortInGrammarOrder(state.storedAffirmations, state.grammars);
    const deterministic = findNearDuplicateGroups(lines);
    const { failure, judgment } = await this.tryJudgeDistinctness(
      state,
      lines,
      signal,
    );
    const clashGroups = mergeClashGroups(
      deterministic,
      judgment?.groups ?? [],
      lines,
    );
    // A check past the last rewrite ends the loop, so whatever it still finds stays as known repeats.
    const endsLoop =
      state.distinctnessRounds + 1 > AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS;

    return {
      clashGroups,
      distinctnessRounds: state.distinctnessRounds + 1,
      knownRepeats: endsLoop ? clashGroups : [],
      modelCalls: judgment === undefined ? [] : [judgment.call],
      tokenUsage: judgment?.usage ?? NO_TOKEN_USAGE,
      validationFailures: failure === undefined ? [] : [failure],
    };
  }

  /** The Python pipeline's `generate_document`: the reference document, from the source analysis. */
  async generateDocument(
    state: AffirmationGraphState,
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const result = await this.writeDocument({
      messages: this.prompts.affirmationsGenerateDocument({
        sourceAnalysis: state.sourceAnalysis,
        subject: state.subject,
      }),
      signal,
      stage: "generate_document",
      tier: "generative",
    });

    return {
      document: result.text,
      modelCalls: [result.call],
      tokenUsage: result.call.usage,
    };
  }

  /** Writes affirmations for each grammar as a new thread; a failure throws a `ThreadFailedError` carrying the thread id. */
  async run(
    subjectReference: SubjectReference,
    options: AffirmationGraphOptions = {},
  ): Promise<AffirmationGraphRun> {
    const {
      checkpointer,
      configuration,
      subject,
      subjectId,
      subjectType,
      threadId,
    } = await this.researchGraph.beginThread(subjectReference, "affirmations");
    const grammars = await this.loadGrammars(options.grammarIds);
    const nodes = AFFIRMATION_GRAPH_NODES;

    const graph = new StateGraph(AFFIRMATION_GRAPH_STATE)
      .addNode(SEARCH_SOURCES_NODE, async (state) =>
        this.researchGraph.searchSources(state),
      )
      .addNode(nodes.analyzeSources, async (state, config) =>
        this.analyzeSources(state, config.signal),
      )
      .addNode(nodes.generateDocument, async (state, config) =>
        this.generateDocument(state, config.signal),
      )
      .addNode(nodes.analyzeDocument, async (state, config) =>
        this.analyzeDocument(state, config.signal),
      )
      .addNode(nodes.writeFacets, async (state, config) =>
        this.writeFacets(state, config.signal),
      )
      .addNode(nodes.writeGrammar, async (input: GrammarBranchInput, config) =>
        this.grammarBranch.writeGrammar({ ...input, signal: config.signal }),
      )
      .addNode(nodes.checkDistinctness, async (state, config) =>
        this.checkDistinctness(state, config.signal),
      )
      .addNode(nodes.rewriteClashes, async (input: ClashRewriteInput, config) =>
        this.distinctness.rewriteClash({ ...input, signal: config.signal }),
      )
      .addEdge(START, SEARCH_SOURCES_NODE)
      .addEdge(SEARCH_SOURCES_NODE, nodes.analyzeSources)
      .addEdge(nodes.analyzeSources, nodes.generateDocument)
      .addEdge(nodes.generateDocument, nodes.analyzeDocument)
      .addEdge(nodes.analyzeDocument, nodes.writeFacets)
      .addConditionalEdges(
        nodes.writeFacets,
        (state) =>
          state.grammars.map(
            (grammar, grammarIndex) =>
              new Send(nodes.writeGrammar, {
                document: state.document,
                documentAnalysis: state.documentAnalysis,
                facets: facetsOfGrammar(state, grammarIndex),
                grammar,
                grammarIndex,
                subject: state.subject,
                subjectId: state.subjectId,
                subjectType: state.subjectType,
                threadId: state.threadId,
              }),
          ),
        [nodes.writeGrammar],
      )
      .addEdge(nodes.writeGrammar, nodes.checkDistinctness)
      .addConditionalEdges(
        nodes.checkDistinctness,
        (state) =>
          state.clashGroups.length > 0 &&
          state.distinctnessRounds <= AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS
            ? clashRewriteInputs(state).map(
                (input) => new Send(nodes.rewriteClashes, input),
              )
            : END,
        [nodes.rewriteClashes, END],
      )
      .addEdge(nodes.rewriteClashes, nodes.checkDistinctness)
      .compile({ checkpointer });
    const state = await invokeThread(threadId, async () =>
      graph.invoke(
        { grammars, subject, subjectId, subjectType, threadId },
        {
          ...configuration,
          maxConcurrency: AFFIRMATION_MAXIMUM_CONCURRENCY,
          recursionLimit: recursionLimitFor(),
        },
      ),
    );

    return {
      distinctness: {
        knownRepeats: toKnownRepeats(
          state.knownRepeats,
          state.storedAffirmations,
        ),
        rewrittenCount: state.rewrittenCount,
        rounds: state.distinctnessRounds,
      },
      outcomes: outcomesInGrammarOrder(state.outcomes),
      threadId,
      tokenUsage: state.tokenUsage,
      validationFailures: state.validationFailures,
    };
  }

  /** Asks the analytical tier for the subject's facets and hands them to the grammars round-robin, three to each. */
  async writeFacets(
    state: AffirmationGraphState,
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const messages = this.prompts.affirmationsWriteFacets({
      documentAnalysis: state.documentAnalysis,
      linesWanted: AFFIRMATIONS_PER_GRAMMAR * state.grammars.length,
      subject: state.subject,
    });
    const result = await this.inference.generateStructured(
      "analytical",
      writtenFacetsSchema,
      { input: messages, signal },
    );

    return {
      facets: result.output.facets,
      grammarFacets: assignFacets(
        result.output.facets,
        state.grammars.length,
        AFFIRMATIONS_PER_GRAMMAR,
      ),
      modelCalls: [
        {
          answer: JSON.stringify(result.output),
          messages,
          stage: "write_facets",
          tier: "analytical",
          usage: result.usage,
        },
      ],
      tokenUsage: result.usage,
    };
  }
}
