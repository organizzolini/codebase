import { Module } from "@nestjs/common";

import { SideGraphsModule } from "./modules/side-graphs/side-graphs.module";
import { SideMeasurementService } from "./side-measurement.service";

/**
 * Side measurement module: measures one side of a branch.
 */
@Module({
  controllers: [],
  exports: [SideMeasurementService],
  imports: [SideGraphsModule],
  providers: [SideMeasurementService],
})
export class SideMeasurementModule {}
