import { Module } from "@nestjs/common";

import { InflectionCountAttributeModule } from "../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.module";
import { PointAttributesModule } from "../../../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";
import { IsClosedLoopAttributeModule } from "../is-closed-loop-attribute/is-closed-loop-attribute.module";

import { IsParallelAttributeService } from "./is-parallel-attribute.service";
import { IsSnakeAttributeService } from "./is-snake-attribute.service";
import { IsWaterfallsAttributeService } from "./is-waterfalls-attribute.service";

/**
 * Provides and exports the bent strands pattern attribute evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    IsParallelAttributeService,
    IsSnakeAttributeService,
    IsWaterfallsAttributeService,
  ],
  imports: [
    CompoundUtilitiesModule,
    PointAttributesModule,
    IsClosedLoopAttributeModule,
    InflectionCountAttributeModule,
  ],
  providers: [
    IsParallelAttributeService,
    IsSnakeAttributeService,
    IsWaterfallsAttributeService,
  ],
})
export class IsParallelAttributeModule {}
