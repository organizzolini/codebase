import { Module } from "@nestjs/common";

import { AspectCalculationSupportModule } from "../../../aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.module";
import { AspectGraphModule } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.module";

import { CompoundShapesService } from "./compound-shapes.service";

/**
 * Compound shapes module: matches patterns declared as positions joined by aspects.
 */
@Module({
  controllers: [],
  exports: [CompoundShapesService],
  imports: [AspectGraphModule, AspectCalculationSupportModule],
  providers: [CompoundShapesService],
})
export class CompoundShapesModule {}
