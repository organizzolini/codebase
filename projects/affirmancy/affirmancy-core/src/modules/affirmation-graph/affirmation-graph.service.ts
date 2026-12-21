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

import { writtenFacetsSchema } from "../prompt/prompt.constants";
import { PromptService } from "../prompt/prompt.service";
import { SEARCH_SOURCES_NODE } from "../research-graph/research-graph.constants";
import { ResearchGraphService } from "../research-graph/research-graph.service";

import {
  AFFIRMATION_GRAPH_NODES,
  AFFIRMATION_GRAPH_STATE,
  AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS,
  AFFIRMATION_RECURSION_LIMIT,
  AFFIRMATIONS_PER_FACET,
  AFFIRMATIONS_PER_GRAMMAR,
} from "./affirmation-graph.constants";
import { DistinctnessService } from "./modules/distinctness/distinctness.service";
import { FacetAssignmentService } from "./modules/facet-assignment/facet-assignment.service";
import { FacetTurnService } from "./modules/facet-turn/facet-turn.service";
import { GrammarBranchService } from "./modules/grammar-branch/grammar-branch.service";

import type { Facet, PromptGrammarValue } from "../prompt/prompt.types";
import type { ResearchThreadStart } from "../research-graph/research-graph.types";
import type {
  AffirmationGraphBuilder,
  AffirmationGraphState,
  AffirmationGraphUpdate,
  CompiledAffirmationGraph,
  DocumentResult,
  DocumentStep,
} from "./affirmation-graph-node.types";
import type {
  AffirmationGraphOptions,
  AffirmationGraphRun,
  GrammarOutcome,
  IdentifiedGrammar,
  IndexedGrammarOutcome,
  KnownRepeat,
  StoredAffirmation,
} from "./affirmation-graph.types";
import type { ClashGroup } from "./modules/distinctness/distinctness.types";
import type {
  ClashRewriteInput,
  GrammarBranchSend,
} from "./modules/grammar-branch/grammar-branch.types";
import type { SubjectReference } from "@codebase/affirmancy-db";
import type { Repository } from "typeorm";

/**
 * The whole affirmation pipeline as one LangGraph graph: source search, the reference document, facets, one parallel branch per grammar, then a distinctness check that rewrites clashing affirmations for up to three rounds. Checkpoints are saved under one thread; only affirmations that passed both validators are stored.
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
    private readonly facetAssignment: FacetAssignmentService,
    private readonly facetTurn: FacetTurnService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(AffirmationGraphService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Registers the nodes that research the subject, write its document and plan its facets. */
  private addDocumentNodes(
    graph: AffirmationGraphBuilder,
  ): AffirmationGraphBuilder {
    const nodes = AFFIRMATION_GRAPH_NODES;

    return graph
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
      .addNode(nodes.assignFacets, async (state, config) =>
        this.facetAssignment.assignFacets(state, config.signal),
      );
  }

  /** Wires the nodes: facets feed one branch a grammar, then clashing affirmations are rewritten and rechecked. */
  private compileGraph(
    checkpointer: ResearchThreadStart["checkpointer"],
  ): CompiledAffirmationGraph {
    const nodes = AFFIRMATION_GRAPH_NODES;
    // Branches of one fan-out cannot read each other's state, so they share this record.
    const turns = this.facetTurn.openTurns();

    return this.addDocumentNodes(new StateGraph(AFFIRMATION_GRAPH_STATE))
      .addNode(
        nodes.writeGrammar,
        async ({ plan, subjectFacets, ...input }: GrammarBranchSend, config) =>
          this.facetTurn.takeTurn(
            turns,
            input.facets.map(({ name }) => name),
            async (affirmations, turn) =>
              this.grammarBranch.writeGrammar({
                ...input,
                affirmations,
                signal: config.signal,
                swapFacet: (stuckName) =>
                  this.facetTurn.swapFacet(turns, turn, {
                    facets: subjectFacets,
                    plan,
                    stuckName,
                  }),
              }),
          ),
      )
      .addNode(nodes.checkDistinctness, async (state, config) =>
        this.distinctness.checkDistinctness(state, config.signal),
      )
      .addNode(
        nodes.rewriteClashes,
        async (input: Omit<ClashRewriteInput, "affirmations">, config) =>
          this.facetTurn.takeTurn(
            turns,
            input.assignedFacetName === undefined
              ? []
              : [input.assignedFacetName],
            async (affirmations) =>
              this.grammarBranch.rewriteAffirmation({
                ...input,
                affirmations,
                signal: config.signal,
              }),
          ),
      )
      .addEdge(START, SEARCH_SOURCES_NODE)
      .addEdge(SEARCH_SOURCES_NODE, nodes.analyzeSources)
      .addEdge(nodes.analyzeSources, nodes.generateDocument)
      .addEdge(nodes.generateDocument, nodes.analyzeDocument)
      .addEdge(nodes.analyzeDocument, nodes.writeFacets)
      .addEdge(nodes.writeFacets, nodes.assignFacets)
      .addConditionalEdges(
        nodes.assignFacets,
        (state) => this.grammarSends(state),
        [nodes.writeGrammar],
      )
      .addEdge(nodes.writeGrammar, nodes.checkDistinctness)
      .addConditionalEdges(
        nodes.checkDistinctness,
        (state) =>
          state.clashGroups.length > 0 &&
          state.distinctnessRounds <= AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS
            ? this.distinctness
                .clashRewriteInputs(state)
                .map((input) => new Send(nodes.rewriteClashes, input))
            : END,
        [nodes.rewriteClashes, END],
      )
      .addEdge(nodes.rewriteClashes, nodes.checkDistinctness)
      .compile({ checkpointer });
  }

  /** The facets without any that repeats an earlier one's name, since a name is what tells two apart. */
  private distinctFacets(facets: readonly Facet[]): Facet[] {
    return facets.filter(
      ({ name }, index) =>
        facets.findIndex((facet) => facet.name === name) === index,
    );
  }

  /** One `write_grammar` branch per grammar, in a shuffled order. */
  private grammarSends(state: AffirmationGraphState): Send[] {
    return this.facetTurn.shuffle([...state.grammars.entries()]).map(
      ([grammarIndex, grammar]) =>
        new Send(AFFIRMATION_GRAPH_NODES.writeGrammar, {
          document: state.document,
          documentAnalysis: state.documentAnalysis,
          facets: this.facetsOfGrammar(state, grammarIndex),
          grammar,
          grammarIndex,
          plan: state.grammarFacets,
          subject: state.subject,
          subjectFacets: state.facets,
          subjectId: state.subjectId,
          subjectType: state.subjectType,
          threadId: state.threadId,
        } satisfies GrammarBranchSend),
    );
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
      this.toIdentifiedGrammar(
        row,
        examples
          .filter(({ parent }) => parent.id === row.id)
          .map(({ text }) => text),
      ),
    );
  }

  /** Lists outcomes in grammar order, whichever branch finished first, without their positions. */
  private outcomesInGrammarOrder(
    outcomes: readonly IndexedGrammarOutcome[],
  ): GrammarOutcome[] {
    return outcomes
      .toSorted((first, second) => first.grammarIndex - second.grammarIndex)
      .map(({ attempts, exhausted, grammarId, keptCount, rejectedCount }) => ({
        attempts,
        exhausted,
        grammarId,
        keptCount,
        rejectedCount,
      }));
  }

  /** Keeps the name and rule of an axis value, so the saved state holds no row. */
  private toGrammarValue(
    value: null | PromptGrammarValue | undefined,
  ): null | PromptGrammarValue | undefined {
    return value && { name: value.name, note: value.note };
  }

  /** Picks what the prompts read from a grammar's row and adds its example sentences. */
  private toIdentifiedGrammar(
    grammar: Grammar,
    examples: readonly string[],
  ): IdentifiedGrammar {
    return {
      aspect: this.toGrammarValue(grammar.aspect),
      deixis: this.toGrammarValue(grammar.deixis),
      emoji: grammar.emoji,
      examples,
      form: this.toGrammarValue(grammar.form),
      id: grammar.id,
      mood: this.toGrammarValue(grammar.mood),
      name: grammar.name,
      note: grammar.note,
      number: this.toGrammarValue(grammar.number),
      person: this.toGrammarValue(grammar.person),
      polarity: this.toGrammarValue(grammar.polarity),
      tense: this.toGrammarValue(grammar.tense),
      voice: this.toGrammarValue(grammar.voice),
    };
  }

  /** Maps each clashing group to the final texts of its affirmations, in member order; an id with no stored affirmation is skipped. */
  private toKnownRepeats(
    groups: readonly ClashGroup[],
    storedAffirmations: readonly StoredAffirmation[],
  ): KnownRepeat[] {
    return groups.map(({ memberIds }) => ({
      texts: memberIds.flatMap((id) =>
        storedAffirmations
          .filter((stored) => stored.id === id)
          .map(({ text }) => text),
      ),
    }));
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

  /** The facets one grammar gets, from `grammarFacets` at its position. */
  facetsOfGrammar(
    state: AffirmationGraphState,
    grammarIndex: number,
  ): readonly Facet[] {
    const facets = state.grammarFacets.at(grammarIndex);

    if (facets === undefined) {
      throw new Error(`There are no facets at position ${grammarIndex}`);
    }

    return facets;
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
    const graph = this.compileGraph(checkpointer);
    const state = await this.researchGraph.invokeThread(threadId, async () =>
      graph.invoke(
        { grammars, subject, subjectId, subjectType, threadId },
        {
          ...configuration,
          recursionLimit: AFFIRMATION_RECURSION_LIMIT,
        },
      ),
    );

    return {
      distinctness: {
        knownRepeats: this.toKnownRepeats(
          state.knownRepeats,
          state.storedAffirmations,
        ),
        rewrittenCount: state.rewrittenCount,
        rounds: state.distinctnessRounds,
      },
      outcomes: this.outcomesInGrammarOrder(state.outcomes),
      threadId,
      tokenUsage: state.tokenUsage,
      validationFailures: state.validationFailures,
    };
  }

  /** Asks the analytical tier for the subject's facets; an answer with too few counts as a miss. */
  async writeFacets(
    state: AffirmationGraphState,
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const affirmationsWanted = AFFIRMATIONS_PER_GRAMMAR * state.grammars.length;
    // Never fewer than one grammar's affirmations, so each can have its own facet.
    const minimumFacets = Math.max(
      AFFIRMATIONS_PER_GRAMMAR,
      Math.ceil(affirmationsWanted / AFFIRMATIONS_PER_FACET),
    );
    const messages = this.prompts.affirmationsWriteFacets({
      affirmationsWanted,
      documentAnalysis: state.documentAnalysis,
      minimumFacets,
      subject: state.subject,
    });
    const result = await this.inference.generateStructured(
      "analytical",
      // A refinement stays out of the JSON Schema, where some providers refuse a minimum length.
      writtenFacetsSchema.refine(
        ({ facets }) => this.distinctFacets(facets).length >= minimumFacets,
      ),
      { input: messages, signal },
    );

    return {
      facets: this.distinctFacets(result.output.facets),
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
