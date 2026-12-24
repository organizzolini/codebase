import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { HorizontalRectangleCountAttributeService } from "./horizontal-rectangle-count-attribute.service";
import { RectangleUtilitiesService } from "./rectangle-utilities.service";
import { VerticalRectangleCountAttributeService } from "./vertical-rectangle-count-attribute.service";

/**
 * Provides and exports the M×N rectangle attribute evaluators — rings
 * wider than tall and rings taller than wide — as one group
 * `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    RectangleUtilitiesService,
    HorizontalRectangleCountAttributeService,
    VerticalRectangleCountAttributeService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    HorizontalRectangleCountAttributeService,
    RectangleUtilitiesService,
    VerticalRectangleCountAttributeService,
  ],
})
export class RectangleUtilitiesModule {}
