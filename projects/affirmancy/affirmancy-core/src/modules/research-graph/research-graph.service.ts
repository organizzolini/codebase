import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { Subject } from "@codebase/affirmancy-db";
import { CheckpointerService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import { PromptService } from "../prompt/prompt.service";
import { ResearchService } from "../research/research.service";

import { RUN_APPLICATION } from "./research-graph.constants";

import type {
  ResearchState,
  ResearchUpdate,
  RunKind,
  RunMetadata,
  RunStart,
} from "./research-graph.types";

/**
 * The research node and the run start that every graph starting with research
 * reuses. A node is a method over the state, so a graph registers it with
 * `addNode(SEARCH_SOURCES_NODE, (state) => service.searchSources(state))`.
 */
@Injectable()
export class ResearchGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly checkpointer: CheckpointerService,
    private readonly dataSource: DataSource,
    private readonly prompts: PromptService,
    private readonly research: ResearchService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ResearchGraphService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Starts a run: checks SearxNG, loads the subject and gives the run a new
   * thread id with the metadata every checkpoint of it carries. Nothing is
   * saved until the graph is invoked.
   */
  async beginRun(subjectId: string, kind: RunKind): Promise<RunStart> {
    await this.research.requireSearxng();

    const subject = await this.dataSource.getRepository(Subject).findOneOrFail({
      relations: { category: true },
      where: { id: subjectId },
    });
    const metadata: RunMetadata = {
      application: RUN_APPLICATION,
      categorySlug: subject.category.slug,
      kind,
      subjectId,
      subjectSlug: subject.slug,
    };

    const { configuration, threadId } = this.checkpointer.startThread({
      ...metadata,
    });

    return {
      checkpointer: await this.checkpointer.saver(),
      configuration,
      subject: {
        category: { name: subject.category.name },
        name: subject.name,
      },
      subjectId,
      threadId,
    };
  }

  /**
   * Searches for the subject and returns the query and the rendered pages;
   * fails with `NoSourcesError` if none could be read.
   */
  async searchSources(state: ResearchState): Promise<ResearchUpdate> {
    const query = this.prompts.searchSourcesQuery(state.subject);
    const sources = await this.research.gatherSources(query);

    return { query, sources: this.research.renderSources(sources) };
  }
}
