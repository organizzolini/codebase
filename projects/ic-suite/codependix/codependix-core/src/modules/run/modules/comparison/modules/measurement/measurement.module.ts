import { ConfigurationModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { NeighborhoodModule } from "../../../../../neighborhood/neighborhood.module";
import { NestjsProjectModule } from "../../../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../../../python/python.module";
import { TypescriptModule } from "../../../../../typescript/typescript.module";
import { WorkspaceGraphModule } from "../../../../../workspace-graph/workspace-graph.module";
import { BoundaryCyclesModule } from "../../../boundaries/modules/boundary-cycles/boundary-cycles.module";
import { GraphReaderModule } from "../../../graph-reader/graph-reader.module";

import { MeasurementService } from "./measurement.service";
import { ModuleImportsModule } from "./modules/module-imports/module-imports.module";

/** Provides the measurement of one checkout. */
@Module({
  controllers: [],
  exports: [MeasurementService],
  imports: [
    BoundaryCyclesModule,
    ConfigurationModule,
    GraphReaderModule,
    LoggerModule,
    ModuleImportsModule,
    NeighborhoodModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [MeasurementService],
})
export class MeasurementModule {}
