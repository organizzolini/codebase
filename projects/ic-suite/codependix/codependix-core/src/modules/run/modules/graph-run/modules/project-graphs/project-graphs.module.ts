import { ConfigurationModule } from "@codependix/input";
import { DeliveryModule, MermaidModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { ModuleGraphModule } from "../../../../../module-graph/module-graph.module";
import { NestjsProjectModule } from "../../../../../nestjs-project/nestjs-project.module";
import { TypescriptModule } from "../../../../../typescript/typescript.module";

import { ProjectGraphsService } from "./project-graphs.service";

/** Provides every per-project graph pass: Nx, file-imports, and NestJS modules. */
@Module({
  controllers: [],
  exports: [ProjectGraphsService],
  imports: [
    ConfigurationModule,
    DeliveryModule,
    MermaidModule,
    ModuleGraphModule,
    NestjsProjectModule,
    TypescriptModule,
  ],
  providers: [ProjectGraphsService],
})
export class ProjectGraphsModule {}
