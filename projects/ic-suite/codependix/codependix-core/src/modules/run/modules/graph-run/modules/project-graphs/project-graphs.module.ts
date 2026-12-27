import { ConfigurationModule } from "@codependix/input";
import { DeliveryModule, MermaidModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { MeasurementModule } from "../../../measurement/measurement.module";

import { ProjectGraphsService } from "./project-graphs.service";

/** Provides every per-project graph pass: Nx, file-imports, and NestJS modules. */
@Module({
  controllers: [],
  exports: [ProjectGraphsService],
  imports: [
    ConfigurationModule,
    DeliveryModule,
    MeasurementModule,
    MermaidModule,
  ],
  providers: [ProjectGraphsService],
})
export class ProjectGraphsModule {}
