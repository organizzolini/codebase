import { Module } from "@nestjs/common";

import { AspectGraphModule } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.module";
import { CompoundPhaseModule } from "../../../aspects-utilities/modules/compound-phase/compound-phase.module";

import { CompoundShapesService } from "./compound-shapes.service";

/**
 * Compound shapes module: matches patterns declared as positions joined by aspects, for the triple and quadruple families.
 */
@Module({
  controllers: [],
  exports: [CompoundShapesService],
  imports: [AspectGraphModule, CompoundPhaseModule],
  providers: [CompoundShapesService],
})
export class CompoundShapesModule {}
