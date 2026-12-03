import { Module } from "@nestjs/common";

import { CheckpointerModule } from "@codebase/inference";

import { RUN_APPLICATION } from "../research-graph/research-graph.constants";

import { RunHistoryService } from "./run-history.service";

/**
 * Owns the history of the runs: which were made, how each ended and what each
 * contains, read from the application's checkpointer.
 */
@Module({
  controllers: [],
  exports: [RunHistoryService],
  imports: [CheckpointerModule.forRoot({ project: RUN_APPLICATION })],
  providers: [RunHistoryService],
})
export class RunHistoryModule {}
