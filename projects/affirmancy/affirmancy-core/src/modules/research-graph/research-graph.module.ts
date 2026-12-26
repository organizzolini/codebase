import { Module } from "@nestjs/common";

import { DatabaseModule, SubjectModule } from "@codebase/affirmancy-db";
import { CheckpointerModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";

import { PromptModule } from "../prompt/prompt.module";
import { ResearchModule } from "../research/research.module";

import { THREAD_APPLICATION } from "./research-graph.constants";
import { ResearchGraphService } from "./research-graph.service";

/**
 * Owns the research node and the thread start every graph that starts with
 * research shares: the state, `search_sources` and the thread and metadata of
 * a new thread. Brings the application's checkpointer.
 */
@Module({
  controllers: [],
  exports: [ResearchGraphService],
  imports: [
    CheckpointerModule.forRoot({ project: THREAD_APPLICATION }),
    DatabaseModule,
    LoggerModule,
    PromptModule,
    ResearchModule,
    SubjectModule,
  ],
  providers: [ResearchGraphService],
})
export class ResearchGraphModule {}
