import { Module } from "@nestjs/common";

import { DatabaseModule } from "@codebase/affirmancy-db";
import { LoggerModule } from "@codebase/observability";

import { PromptModule } from "../prompt/prompt.module";
import { ResearchModule } from "../research/research.module";

import { ResearchGraphService } from "./research-graph.service";

/**
 * Owns the research node and the run bookkeeping every graph that starts with
 * research shares: the state, `search_sources` and the model-call record.
 */
@Module({
  controllers: [],
  exports: [ResearchGraphService],
  imports: [DatabaseModule, LoggerModule, PromptModule, ResearchModule],
  providers: [ResearchGraphService],
})
export class ResearchGraphModule {}
