import { Module } from "@nestjs/common";

import { ThreadModule } from "@codebase/inference";

import { THREAD_APPLICATION } from "../research-graph/research-graph.constants";

import { AffirmancyThreadsService } from "./affirmancy-threads.service";

/**
 * Owns the history of the threads: which were made, how each ended and what each
 * contains, read from the application's checkpointer.
 */
@Module({
  controllers: [],
  exports: [AffirmancyThreadsService],
  imports: [ThreadModule.forRoot({ project: THREAD_APPLICATION })],
  providers: [AffirmancyThreadsService],
})
export class AffirmancyThreadsModule {}
