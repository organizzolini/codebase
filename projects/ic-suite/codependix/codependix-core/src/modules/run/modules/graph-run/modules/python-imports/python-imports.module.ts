import { ConfigurationModule } from "@codependix/input";
import { DeliveryModule, MermaidModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { PythonModule } from "../../../../../python/python.module";
import { GraphReaderModule } from "../../../graph-reader/graph-reader.module";

import { PythonImportsService } from "./python-imports.service";

/** Provides the Python file-level import graph pass. */
@Module({
  controllers: [],
  exports: [PythonImportsService],
  imports: [
    GraphReaderModule,
    ConfigurationModule,
    DeliveryModule,
    MermaidModule,
    PythonModule,
  ],
  providers: [PythonImportsService],
})
export class PythonImportsModule {}
