import { Module } from "@nestjs/common";

import { TypescriptNodesService } from "./typescript-nodes.service";

/**
 * Keys syntax nodes so the walk can pair a template node with its instance node.
 */
@Module({
  controllers: [],
  exports: [TypescriptNodesService],
  imports: [],
  providers: [TypescriptNodesService],
})
export class TypescriptNodesModule {}
