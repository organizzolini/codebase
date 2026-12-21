import { Module } from "@nestjs/common";

import { ComponentGraphModule } from "../component-graph/component-graph.module";

import { ComponentMeasurementService } from "./component-measurement.service";
import { ComponentTreeModule } from "./modules/component-tree/component-tree.module";

/**
 * Provides the component limits evaluated for each React root.
 */
@Module({
  controllers: [],
  exports: [ComponentMeasurementService, ComponentTreeModule],
  imports: [ComponentGraphModule, ComponentTreeModule],
  providers: [ComponentMeasurementService],
})
export class ComponentMeasurementModule {}
