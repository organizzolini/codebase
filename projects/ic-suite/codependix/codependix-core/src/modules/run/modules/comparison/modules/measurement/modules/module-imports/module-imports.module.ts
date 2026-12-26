import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ModuleGraphModule } from "../../../../../../../module-graph/module-graph.module";
import { NeighborhoodModule } from "../../../../../../../neighborhood/neighborhood.module";
import { NestjsProjectModule } from "../../../../../../../nestjs-project/nestjs-project.module";
import { GraphReaderModule } from "../../../../../graph-reader/graph-reader.module";

import { ModuleImportsService } from "./module-imports.service";

/** Provides the measurement of NestJS module imports. */
@Module({
  controllers: [],
  exports: [ModuleImportsService],
  imports: [
    GraphReaderModule,
    LoggerModule,
    ModuleGraphModule,
    NeighborhoodModule,
    NestjsProjectModule,
  ],
  providers: [ModuleImportsService],
})
export class ModuleImportsModule {}
