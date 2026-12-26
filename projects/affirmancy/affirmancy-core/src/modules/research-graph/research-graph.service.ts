import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { SubjectService } from "@codebase/affirmancy-db";
import { CheckpointerService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import { PromptService } from "../prompt/prompt.service";
import { ResearchService } from "../research/research.service";

import {
  THREAD_APPLICATION,
  ThreadFailedError,
} from "./research-graph.constants";

import type {
  ResearchState,
  ResearchThreadStart,
  ResearchUpdate,
  ThreadKind,
  ThreadMetadata,
} from "./research-graph.types";
import type { SubjectReference } from "@codebase/affirmancy-db";

/**
 * The research node and the thread start that every graph starting with research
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
    private readonly subjectService: SubjectService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ResearchGraphService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Starts a thread: checks SearxNG, loads the subject and mints a thread id; nothing is saved until the graph is invoked. */
  async beginThread(
    subjectReference: SubjectReference,
    kind: ThreadKind,
  ): Promise<ResearchThreadStart> {
    await this.research.requireSearxng();

    const subject = await this.subjectService.findSubject(
      this.dataSource,
      subjectReference,
    );
    const { subjectId, subjectType } = subjectReference;
    const metadata: ThreadMetadata = {
      application: THREAD_APPLICATION,
      kind,
      subjectId,
      subjectSlug: subject.slug,
      subjectType,
    };

    const { configuration, threadId } = this.checkpointer.startThread({
      ...metadata,
    });

    return {
      checkpointer: await this.checkpointer.saver(),
      configuration,
      subject: {
        name: subject.name,
        typeName: this.prompts.describeSubjectType(subjectType),
      },
      subjectId,
      subjectType,
      threadId,
    };
  }

  /** Runs the graph invocation; a failure leaves as a `ThreadFailedError` naming the thread, with the original as its cause. */
  async invokeThread<Result>(
    threadId: string,
    invocation: () => Promise<Result>,
  ): Promise<Result> {
    try {
      return await invocation();
    } catch (error) {
      throw new ThreadFailedError(threadId, error);
    }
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
