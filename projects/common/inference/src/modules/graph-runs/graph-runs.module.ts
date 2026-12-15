import { Module } from "@nestjs/common";

import { CheckpointerService } from "../checkpointer/checkpointer.service";
import { ThreadService } from "../thread/thread.service";

import { GraphRunsService } from "./graph-runs.service";

/**
 * Registers the graph runs service with a checkpointer and thread reader of its
 * own, connected as the project the application's `CheckpointerModule.forRoot`
 * names, so importing it needs no project.
 */
@Module({
  controllers: [],
  exports: [GraphRunsService],
  imports: [],
  providers: [CheckpointerService, GraphRunsService, ThreadService],
})
export class GraphRunsModule {}
