import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { GenerationService } from "@codebase/affirmancy-db";
import { INFERENCE_TIER_TEMPERATURES } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";

import { PromptService } from "../prompt/prompt.service";
import { ResearchService } from "../research/research.service";

import type {
  RecordCallInput,
  ResearchGraphConfiguration,
  ResearchState,
  ResearchUpdate,
} from "./research-graph.types";

/**
 * The research node and the run bookkeeping that every graph starting with
 * research reuses. A node is a method over the state, so a graph registers it
 * with `addNode(SEARCH_SOURCES_NODE, (state) => service.searchSources(state))`.
 */
@Injectable()
export class ResearchGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly generation: GenerationService,
    private readonly prompts: PromptService,
    private readonly research: ResearchService,
    @Inject(ConfigService)
    private readonly configuration: ResearchGraphConfiguration,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ResearchGraphService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Marks the run failed with the error's message and logs it. A failure of
   * its own (the database is down) is logged and swallowed, so the caller can
   * rethrow the original error.
   */
  async failRun(runId: string, error: unknown): Promise<void> {
    const failureMessage =
      error instanceof Error ? error.message : String(error);

    this.logger.error(`❌ Failed run ${runId}: ${failureMessage}`);

    try {
      await this.generation.failRun(runId, failureMessage);
    } catch (recordingError) {
      this.logger.error(
        `❌ Failed to mark run ${runId} as failed: ${recordingError instanceof Error ? recordingError.message : String(recordingError)}`,
      );
    }
  }

  /** Stores one model call of the run: the configured model, the tier's temperature and the token counts. */
  async recordCall({
    runId,
    stage,
    tier,
    usage,
  }: RecordCallInput): Promise<void> {
    await this.generation.addCall(runId, {
      inputTokens: usage.inputTokens,
      model: this.configuration.getOrThrow("OPENROUTER_MODEL"),
      outputTokens: usage.outputTokens,
      stage,
      temperature: INFERENCE_TIER_TEMPERATURES[tier],
      tier,
      totalTokens: usage.totalTokens,
    });
  }

  /**
   * The Python pipeline's `search_sources`: searches for the subject, stores each
   * readable page as a source of the run, and returns the query with the
   * pages rendered for the prompts. Fails with `NoSourcesError` when no page
   * could be read.
   */
  async searchSources(state: ResearchState): Promise<ResearchUpdate> {
    const query = this.prompts.searchSourcesQuery(state.subject);
    const sources = await this.research.gatherSources(query);

    await Promise.all(
      sources.map(async (source) =>
        this.generation.addSource(state.runId, source),
      ),
    );

    return { query, sources: this.research.renderSources(sources) };
  }
}
