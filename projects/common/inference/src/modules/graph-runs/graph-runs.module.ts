import { Module } from "@nestjs/common";

import { CheckpointerService } from "../checkpointer/checkpointer.service";
import { ThreadService } from "../thread/thread.service";

import { GraphRunsService } from "./graph-runs.service";
import { LineBatchesModule } from "./modules/line-batches/line-batches.module";

/**
 * Registers the graph runs service with a checkpointer and thread reader of its
 * own. Needs the application's `CheckpointerModule.forRoot`, which names the
 * project; without it the first run fails, not the boot.
 */
@Module({
  controllers: [],
  exports: [GraphRunsService],
  imports: [LineBatchesModule],
  providers: [CheckpointerService, GraphRunsService, ThreadService],
})
export class GraphRunsModule {}
