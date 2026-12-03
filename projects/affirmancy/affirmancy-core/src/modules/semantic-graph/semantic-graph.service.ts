import { END, START, StateGraph } from "@langchain/langgraph";
import { Injectable } from "@nestjs/common";

import { InferenceService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import { PromptService } from "../prompt/prompt.service";
import { SEARCH_SOURCES_NODE } from "../research-graph/research-graph.constants";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { invokeThread } from "../research-graph/research-graph.utilities";

import {
  GENERATE_SEMANTIC_DOCUMENT_NODE,
  SEMANTIC_GRAPH_STATE,
} from "./semantic-graph.constants";

import type {
  SemanticGraphRun,
  SemanticGraphState,
  SemanticGraphUpdate,
} from "./semantic-graph.types";

/**
 * Researches a subject and writes its semantic document (controlled-vocabulary
 * prose for embeddings): the Python pipeline's `search_sources` then
 * `generate_semantic_document`, as a LangGraph graph. The run is saved as
 * checkpoints under one thread, a failed one included.
 */
@Injectable()
export class SemanticGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    private readonly researchGraph: ResearchGraphService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SemanticGraphService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The Python pipeline's `generate_semantic_document`: writes the semantic document from the sources. */
  private async generateDocument(
    state: SemanticGraphState,
  ): Promise<SemanticGraphUpdate> {
    const messages = this.prompts.semanticGenerateDocumentFromSources({
      sources: state.sources,
      subject: state.subject,
    });
    const result = await this.inference.generate("generative", messages);

    return {
      document: result.output,
      modelCalls: [
        {
          answer: result.output,
          messages,
          stage: GENERATE_SEMANTIC_DOCUMENT_NODE,
          tier: "generative",
          usage: result.usage,
        },
      ],
      tokenUsage: result.usage,
    };
  }

  // 🌎 Public Methods

  /**
   * Researches and writes the semantic document as one run, saved as
   * checkpoints under a new thread. A failure leaves as a `RunFailedError`
   * carrying the thread id; LangGraph records it on the thread as an error.
   */
  async run(subjectId: string): Promise<SemanticGraphRun> {
    const { checkpointer, configuration, subject, threadId } =
      await this.researchGraph.beginRun(subjectId, "semantic");
    const graph = new StateGraph(SEMANTIC_GRAPH_STATE)
      .addNode(SEARCH_SOURCES_NODE, async (state) =>
        this.researchGraph.searchSources(state),
      )
      .addNode(GENERATE_SEMANTIC_DOCUMENT_NODE, async (state) =>
        this.generateDocument(state),
      )
      .addEdge(START, SEARCH_SOURCES_NODE)
      .addEdge(SEARCH_SOURCES_NODE, GENERATE_SEMANTIC_DOCUMENT_NODE)
      .addEdge(GENERATE_SEMANTIC_DOCUMENT_NODE, END)
      .compile({ checkpointer });
    const { document, tokenUsage } = await invokeThread(threadId, async () =>
      graph.invoke({ subject, subjectId, threadId }, configuration),
    );

    return { document, threadId, tokenUsage };
  }
}
