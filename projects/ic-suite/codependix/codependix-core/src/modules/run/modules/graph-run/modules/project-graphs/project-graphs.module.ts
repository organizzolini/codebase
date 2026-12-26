import { ConfigurationModule } from "@codependix/input";
import { DeliveryModule, MermaidModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { NestjsProjectModule } from "../../../../../nestjs-project/nestjs-project.module";
import { TypescriptModule } from "../../../../../typescript/typescript.module";
import { GraphReaderModule } from "../../../graph-reader/graph-reader.module";

import { ProjectGraphsService } from "./project-graphs.service";

/** Provides every per-project graph pass: Nx, file-imports, and NestJS modules. */
@Module({
  controllers: [],
  exports: [ProjectGraphsService],
  imports: [
    GraphReaderModule,
    ConfigurationModule,
    DeliveryModule,
    MermaidModule,
    NestjsProjectModule,
    TypescriptModule,
  ],
  providers: [ProjectGraphsService],
})
export class ProjectGraphsModule {}
