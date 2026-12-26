import { Module } from "@nestjs/common";

import { ModuleGraphModule } from "../../../module-graph/module-graph.module";
import { NestjsProjectModule } from "../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../python/python.module";
import { TypescriptModule } from "../../../typescript/typescript.module";

import { GraphReaderService } from "./graph-reader.service";

/** The one place a project's graph is built. */
@Module({
  controllers: [],
  exports: [GraphReaderService],
  imports: [
    ModuleGraphModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
  ],
  providers: [GraphReaderService],
})
export class GraphReaderModule {}
