import { Module } from "@nestjs/common";

import { BoundaryGraphService } from "./boundary-graph.service";

/** Flattens each of codependix's four graphs into the one shape rules read. */
@Module({
  controllers: [],
  exports: [BoundaryGraphService],
  imports: [],
  providers: [BoundaryGraphService],
})
export class BoundaryGraphModule {}
