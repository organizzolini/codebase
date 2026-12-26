import { Module } from "@nestjs/common";

import { ThreadModule } from "@codebase/inference";

import { PromptModule } from "../prompt/prompt.module";
import { THREAD_APPLICATION } from "../research-graph/research-graph.constants";

import { ThreadsService } from "./threads.service";

/**
 * Owns the history of the threads: which were made, how each ended and what each
 * contains, read from the application's checkpointer.
 */
@Module({
  controllers: [],
  exports: [ThreadsService],
  imports: [
    ThreadModule.forRoot({ project: THREAD_APPLICATION }),
    PromptModule,
  ],
  providers: [ThreadsService],
})
export class ThreadsModule {}
