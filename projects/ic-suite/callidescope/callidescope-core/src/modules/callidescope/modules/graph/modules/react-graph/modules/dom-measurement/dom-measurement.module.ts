import { Module } from "@nestjs/common";

import { DomGraphModule } from "../dom-graph/dom-graph.module";

import { DomMeasurementService } from "./dom-measurement.service";
import { DomTreeModule } from "./modules/dom-tree/dom-tree.module";

/**
 * Provides the DOM limits evaluated for each React root.
 */
@Module({
  controllers: [],
  exports: [DomMeasurementService, DomTreeModule],
  imports: [DomGraphModule, DomTreeModule],
  providers: [DomMeasurementService],
})
export class DomMeasurementModule {}
