import { NeighborhoodModule } from "@codependix/nx-projects";
import { Module } from "@nestjs/common";

import { BoundaryFailureService } from "./boundary-failure.service";

/** Turns an error a graph builder raised into the failure a run reports. */
@Module({
  controllers: [],
  exports: [BoundaryFailureService],
  imports: [NeighborhoodModule],
  providers: [BoundaryFailureService],
})
export class BoundaryFailureModule {}
