import { Module } from "@nestjs/common";

import { ComponentChildrenModule } from "./modules/component-children/component-children.module";
import { ComponentGraphModule } from "./modules/component-graph/component-graph.module";
import { ComponentMeasurementModule } from "./modules/component-measurement/component-measurement.module";
import { DomGraphModule } from "./modules/dom-graph/dom-graph.module";
import { DomMeasurementModule } from "./modules/dom-measurement/dom-measurement.module";
import { ReactGraphService } from "./react-graph.service";

/**
 * Provides component and DOM graph construction and limit measurement.
 */
@Module({
  controllers: [],
  exports: [
    ComponentChildrenModule,
    ComponentGraphModule,
    ComponentMeasurementModule,
    DomGraphModule,
    DomMeasurementModule,
    ReactGraphService,
  ],
  imports: [
    ComponentChildrenModule,
    ComponentGraphModule,
    ComponentMeasurementModule,
    DomGraphModule,
    DomMeasurementModule,
  ],
  providers: [ReactGraphService],
})
export class ReactGraphModule {}
