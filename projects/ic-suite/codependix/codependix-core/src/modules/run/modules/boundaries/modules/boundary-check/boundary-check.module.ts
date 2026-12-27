import { Module } from "@nestjs/common";

import { MeasurementModule } from "../../../measurement/measurement.module";
import { BoundariesModule } from "../../boundaries.module";

import { BoundaryCheckService } from "./boundary-check.service";
import { BoundaryFailureModule } from "./modules/boundary-failure/boundary-failure.module";
import { BoundaryGraphModule } from "./modules/boundary-graph/boundary-graph.module";

/** Wires rule evaluation together with the measurement it judges. */
@Module({
  controllers: [],
  exports: [
    BoundariesModule,
    BoundaryCheckService,
    BoundaryFailureModule,
    BoundaryGraphModule,
  ],
  imports: [
    BoundariesModule,
    BoundaryFailureModule,
    BoundaryGraphModule,
    MeasurementModule,
  ],
  providers: [BoundaryCheckService],
})
export class BoundaryCheckModule {}
