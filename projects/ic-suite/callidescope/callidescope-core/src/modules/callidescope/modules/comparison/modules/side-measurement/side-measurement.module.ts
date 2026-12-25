import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { WorkspaceModule } from "../../../../../workspace/workspace.module";
import { CallidescopeModule } from "../../../../callidescope.module";

import { SideMeasurementService } from "./side-measurement.service";

/**
 * Side measurement module: measures one side of a branch.
 */
@Module({
  controllers: [],
  exports: [SideMeasurementService],
  imports: [CallidescopeModule, ConfigurationModule, WorkspaceModule],
  providers: [SideMeasurementService],
})
export class SideMeasurementModule {}
