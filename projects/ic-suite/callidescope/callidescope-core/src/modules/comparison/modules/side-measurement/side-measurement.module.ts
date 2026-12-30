import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { ProjectMovesModule } from "@codebase/processes";

import { CallidescopeModule } from "../../../callidescope/callidescope.module";
import { TracedProjectsModule } from "../../../workspace/modules/traced-projects/traced-projects.module";

import { SideMeasurementService } from "./side-measurement.service";

/**
 * Side measurement module: measures one side of a branch.
 */
@Module({
  controllers: [],
  exports: [SideMeasurementService],
  imports: [
    CallidescopeModule,
    ConfigurationModule,
    ProjectMovesModule,
    TracedProjectsModule,
  ],
  providers: [SideMeasurementService],
})
export class SideMeasurementModule {}
