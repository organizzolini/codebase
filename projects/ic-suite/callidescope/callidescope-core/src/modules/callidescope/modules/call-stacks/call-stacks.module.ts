import { Module } from "@nestjs/common";

import { CallablesModule } from "../../../callables/callables.module";
import { GraphModule } from "../../../graph/graph.module";

import { CallStacksService } from "./call-stacks.service";

/**
 * Call stacks module: reads a run's graph into the flat form comparisons use.
 */
@Module({
  controllers: [],
  exports: [CallStacksService],
  imports: [CallablesModule, GraphModule],
  providers: [CallStacksService],
})
export class CallStacksModule {}
