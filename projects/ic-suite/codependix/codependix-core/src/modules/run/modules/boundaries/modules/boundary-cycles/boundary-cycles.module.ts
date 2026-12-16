import { Module } from "@nestjs/common";

import { BoundaryCyclesService } from "./boundary-cycles.service";

/** Finds the cycles in a graph within a node set. */
@Module({
  controllers: [],
  exports: [BoundaryCyclesService],
  imports: [],
  providers: [BoundaryCyclesService],
})
export class BoundaryCyclesModule {}
