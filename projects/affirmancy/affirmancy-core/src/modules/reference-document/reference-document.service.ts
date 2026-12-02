import { END, START, StateGraph } from "@langchain/langgraph";
import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { GenerationService, Subject } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import { PromptService } from "../prompt/prompt.service";
import { SEARCH_SOURCES_NODE } from "../research-graph/research-graph.constants";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { ResearchService } from "../research/research.service";

import {
  GENERATE_DOCUMENT_NODE,
  REFERENCE_DOCUMENT_STATE,
} from "./reference-document.constants";

import type {
  ReferenceDocumentRun,
  ReferenceDocumentState,
  ReferenceDocumentUpdate,
} from "./reference-document.types";

/**
 * Researches a subject and writes its reference document: the Python pipeline's
 * `search_sources` then `generate_document`, as a LangGraph graph. Everything
 * the graph makes is stored under a new run, a failed one included.
 */
@Injectable()
export class ReferenceDocumentService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly generation: GenerationService,
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
    private readonly research: ResearchService,
    private readonly researchGraph: ResearchGraphService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ReferenceDocumentService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The Python pipeline's `generate_document`: writes the document from the sources and stores it. */
  private async generateDocument(
    state: ReferenceDocumentState,
  ): Promise<ReferenceDocumentUpdate> {
    const result = await this.inference.generate(
      "generative",
      this.prompts.affirmationsGenerateDocumentFromSources({
        sources: state.sources,
        subject: state.subject,
      }),
    );

    await this.researchGraph.recordCall({
      runId: state.runId,
      stage: "generate_document",
      tier: "generative",
      usage: result.usage,
    });
    await this.generation.addDocument(state.runId, {
      kind: "affirmations",
      text: result.output,
    });

    return { document: result.output };
  }

  /** Runs `search_sources` then `generate_document` over the run's state. */
  private async invokeGraph(
    runId: string,
    subject: Subject,
  ): Promise<ReferenceDocumentState> {
    return new StateGraph(REFERENCE_DOCUMENT_STATE)
      .addNode(SEARCH_SOURCES_NODE, async (state) =>
        this.researchGraph.searchSources(state),
      )
      .addNode(GENERATE_DOCUMENT_NODE, async (state) =>
        this.generateDocument(state),
      )
      .addEdge(START, SEARCH_SOURCES_NODE)
      .addEdge(SEARCH_SOURCES_NODE, GENERATE_DOCUMENT_NODE)
      .addEdge(GENERATE_DOCUMENT_NODE, END)
      .compile()
      .invoke({ runId, subject });
  }

  // 🌎 Public Methods

  /**
   * Researches the subject and writes its reference document under a new run
   * of kind `affirmations`. Fails before a run exists when SearxNG is down or
   * the subject is unknown. Once the run exists, a failure marks it failed
   * with the error's message, keeps what it had stored, and is rethrown.
   */
  async run(subjectId: string): Promise<ReferenceDocumentRun> {
    await this.research.requireSearxng();

    const subject = await this.dataSource.getRepository(Subject).findOneOrFail({
      relations: { category: true },
      where: { id: subjectId },
    });
    const runId = await this.generation.createRun({
      kind: "affirmations",
      subjectId,
    });

    try {
      const { document } = await this.invokeGraph(runId, subject);

      await this.generation.completeRun(runId);

      return { document, runId };
    } catch (error) {
      const failureMessage =
        error instanceof Error ? error.message : String(error);

      this.logger.error(`❌ Failed run ${runId}: ${failureMessage}`);
      await this.generation.failRun(runId, failureMessage);
      throw error;
    }
  }
}
