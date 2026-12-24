import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { CrossCountAttributeModule } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.module";
import { ForkCountAttributeModule } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.module";
import { PointAttributesModule } from "../../../submatrix-utilities/modules/point-utilities/point-attributes.module";

import { IsForkAttributeService } from "./is-fork-attribute.service";
import { IsPureTreeAttributeService } from "./is-pure-tree-attribute.service";
import { IsArcadeAttributeModule } from "./modules/is-arcade-attribute/is-arcade-attribute.module";

/**
 * Provides and exports the tree junctions pattern attribute evaluators.
 */
@Module({
  controllers: [],
  exports: [
    IsArcadeAttributeModule,
    IsForkAttributeService,
    IsPureTreeAttributeService,
  ],
  imports: [
    IsArcadeAttributeModule,
    CrossCountAttributeModule,
    ForkCountAttributeModule,
    PointAttributesModule,
    BettiNumber0CountAttributeModule,
  ],
  providers: [IsForkAttributeService, IsPureTreeAttributeService],
})
export class IsForkAttributeModule {}
