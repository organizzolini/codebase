import { Module } from "@nestjs/common";

import { GraphModule } from "../graph/graph.module";

import { RenderMeasurementTreeModule } from "./modules/render-measurement-tree/render-measurement-tree.module";
import { RenderMeasurementContextService } from "./render-measurement-context.service";
import { RenderMeasurementService } from "./render-measurement.service";

/** Provides render measurements using the shared call-graph condensation. */
@Module({
  controllers: [],
  exports: [RenderMeasurementService],
  imports: [GraphModule, RenderMeasurementTreeModule],
  providers: [RenderMeasurementContextService, RenderMeasurementService],
})
export class RenderMeasurementModule {}
