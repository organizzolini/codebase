import { Module } from "@nestjs/common";

import { NestjsProjectModule } from "../../../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../../../python/python.module";
import { TypescriptModule } from "../../../../../typescript/typescript.module";
import { WorkspaceGraphModule } from "../../../../../workspace-graph/workspace-graph.module";
import { GraphReaderModule } from "../../../graph-reader/graph-reader.module";
import { BoundariesModule } from "../../boundaries.module";

import { BoundaryCheckService } from "./boundary-check.service";
import { BoundaryFailureModule } from "./modules/boundary-failure/boundary-failure.module";
import { BoundaryGraphModule } from "./modules/boundary-graph/boundary-graph.module";

/** Wires rule evaluation together with the four graph builders it judges. */
@Module({
  controllers: [],
  exports: [
    BoundariesModule,
    BoundaryCheckService,
    BoundaryFailureModule,
    BoundaryGraphModule,
  ],
  imports: [
    GraphReaderModule,
    BoundariesModule,
    BoundaryFailureModule,
    BoundaryGraphModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [BoundaryCheckService],
})
export class BoundaryCheckModule {}
