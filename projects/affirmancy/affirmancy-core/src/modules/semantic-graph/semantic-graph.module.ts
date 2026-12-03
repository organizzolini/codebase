import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";

import { PromptModule } from "../prompt/prompt.module";
import { ResearchGraphModule } from "../research-graph/research-graph.module";

import { SemanticGraphService } from "./semantic-graph.service";

/**
 * Owns the graph that researches a subject and writes its semantic document,
 * saved as checkpoints under one thread.
 */
@Module({
  controllers: [],
  exports: [SemanticGraphService],
  imports: [InferenceModule, LoggerModule, PromptModule, ResearchGraphModule],
  providers: [SemanticGraphService],
})
export class SemanticGraphModule {}
