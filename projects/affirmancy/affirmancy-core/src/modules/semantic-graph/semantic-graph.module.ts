import { Module } from "@nestjs/common";

import { DatabaseModule } from "@codebase/affirmancy-db";
import { InferenceModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";

import { PromptModule } from "../prompt/prompt.module";
import { ResearchGraphModule } from "../research-graph/research-graph.module";
import { ResearchModule } from "../research/research.module";

import { SemanticGraphService } from "./semantic-graph.service";

/**
 * Owns the graph that researches a subject and writes its semantic document,
 * and the run that stores what the graph made.
 */
@Module({
  controllers: [],
  exports: [SemanticGraphService],
  imports: [
    DatabaseModule,
    InferenceModule,
    LoggerModule,
    PromptModule,
    ResearchGraphModule,
    ResearchModule,
  ],
  providers: [SemanticGraphService],
})
export class SemanticGraphModule {}
