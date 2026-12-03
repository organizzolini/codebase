import { END, START, StateGraph } from "@langchain/langgraph";
import { Injectable } from "@nestjs/common";

import { InferenceService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import { PromptService } from "../prompt/prompt.service";
import { SEARCH_SOURCES_NODE } from "../research-graph/research-graph.constants";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { invokeThread } from "../research-graph/research-graph.utilities";

import {
  GENERATE_DOCUMENT_NODE,
  REFERENCE_DOCUMENT_STATE,
} from "./reference-document.constants";

import type {
  ReferenceDocumentRun,
  ReferenceDocumentState,
  ReferenceDocumentUpdate,
} from "./reference-document.types";
import type { SubjectReference } from "@codebase/affirmancy-db";

/**
 * Researches a subject and writes its reference document: the Python pipeline's
 * `search_sources` then `generate_document`, as a LangGraph graph. Its checkpoints
 * are saved under one thread, a failed one included.
 */
@Injectable()
export class ReferenceDocumentService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    private readonly researchGraph: ResearchGraphService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ReferenceDocumentService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The Python pipeline's `generate_document`: writes the document from the sources. */
  private async generateDocument(
    state: ReferenceDocumentState,
  ): Promise<ReferenceDocumentUpdate> {
    const messages = this.prompts.affirmationsGenerateDocumentFromSources({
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
          stage: GENERATE_DOCUMENT_NODE,
          tier: "generative",
          usage: result.usage,
        },
      ],
      tokenUsage: result.usage,
    };
  }

  // 🌎 Public Methods

  /** Writes the reference document as a new thread; a failure throws a `ThreadFailedError` carrying the thread id. */
  async run(subjectReference: SubjectReference): Promise<ReferenceDocumentRun> {
    const {
      checkpointer,
      configuration,
      subject,
      subjectId,
      subjectType,
      threadId,
    } = await this.researchGraph.beginThread(subjectReference, "reference");
    const graph = new StateGraph(REFERENCE_DOCUMENT_STATE)
      .addNode(SEARCH_SOURCES_NODE, async (state) =>
        this.researchGraph.searchSources(state),
      )
      .addNode(GENERATE_DOCUMENT_NODE, async (state) =>
        this.generateDocument(state),
      )
      .addEdge(START, SEARCH_SOURCES_NODE)
      .addEdge(SEARCH_SOURCES_NODE, GENERATE_DOCUMENT_NODE)
      .addEdge(GENERATE_DOCUMENT_NODE, END)
      .compile({ checkpointer });
    const { document, tokenUsage } = await invokeThread(threadId, async () =>
      graph.invoke(
        { subject, subjectId, subjectType, threadId },
        configuration,
      ),
    );

    return { document, threadId, tokenUsage };
  }
}
