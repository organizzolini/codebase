import { ConfigurationModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { NestjsProjectModule } from "../../../../../../../nestjs-project/nestjs-project.module";
import { BoundaryCyclesModule } from "../../../../../boundaries/modules/boundary-cycles/boundary-cycles.module";
import { MeasurementModule } from "../../../../../measurement/measurement.module";
import { RunContextModule } from "../../../../../run-context/run-context.module";

import { ModuleImportsModule } from "./modules/module-imports/module-imports.module";
import { SideGraphsService } from "./side-graphs.service";

/** Provides the graphs of one side. */
@Module({
  controllers: [],
  exports: [SideGraphsService],
  imports: [
    BoundaryCyclesModule,
    ConfigurationModule,
    LoggerModule,
    MeasurementModule,
    ModuleImportsModule,
    NestjsProjectModule,
    RunContextModule,
  ],
  providers: [SideGraphsService],
})
export class SideGraphsModule {}
