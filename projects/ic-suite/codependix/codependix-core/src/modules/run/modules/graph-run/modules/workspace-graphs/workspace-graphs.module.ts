import { ConfigurationModule } from "@codependix/input";
import { DeliveryModule, MermaidModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { MeasurementModule } from "../../../measurement/measurement.module";

import { WorkspaceGraphsService } from "./workspace-graphs.service";

/** Provides every whole-workspace graph pass: Nx, file-imports, and NestJS modules. */
@Module({
  controllers: [],
  exports: [WorkspaceGraphsService],
  imports: [
    ConfigurationModule,
    DeliveryModule,
    MeasurementModule,
    MermaidModule,
  ],
  providers: [WorkspaceGraphsService],
})
export class WorkspaceGraphsModule {}
