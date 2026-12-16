import { Module } from "@nestjs/common";

import { ModuleGraphModule } from "../../../module-graph/module-graph.module";
import { NeighborhoodModule } from "../../../neighborhood/neighborhood.module";
import { NestjsProjectModule } from "../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../python/python.module";
import { TypescriptModule } from "../../../typescript/typescript.module";
import { WorkspaceGraphModule } from "../../../workspace-graph/workspace-graph.module";
import { BoundariesModule } from "../../boundaries.module";

import { BoundaryCheckService } from "./boundary-check.service";
import { BoundaryFailureService } from "./boundary-failure.service";
import { BoundaryGraphService } from "./boundary-graph.service";

/** Wires rule evaluation together with the four graph builders it judges. */
@Module({
  controllers: [],
  exports: [
    BoundariesModule,
    BoundaryCheckService,
    BoundaryFailureService,
    BoundaryGraphService,
  ],
  imports: [
    BoundariesModule,
    ModuleGraphModule,
    NeighborhoodModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [
    BoundaryCheckService,
    BoundaryFailureService,
    BoundaryGraphService,
  ],
})
export class BoundaryCheckModule {}
