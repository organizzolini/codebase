import { Module } from "@nestjs/common";

import { IsBarsAttributeModule } from "../is-bars-attribute/is-bars-attribute.module";
import { IsBoxesAttributeModule } from "../is-boxes-attribute/is-boxes-attribute.module";
import { IsCrossAttributeModule } from "../is-cross-attribute/is-cross-attribute.module";
import { IsForkAttributeModule } from "../is-fork-attribute/is-fork-attribute.module";
import { IsParallelAttributeModule } from "../is-parallel-attribute/is-parallel-attribute.module";
import { IsSwirlAttributeModule } from "../is-swirl-attribute/is-swirl-attribute.module";

import { StrandUtilitiesModule } from "./strand-utilities.module";

/**
 * Provides and exports every compound pattern attribute evaluator, one boolean per
 * named pattern, through one module per group of patterns.
 */
@Module({
  controllers: [],
  exports: [
    IsParallelAttributeModule,
    StrandUtilitiesModule,
    IsBoxesAttributeModule,
    IsCrossAttributeModule,
    IsBarsAttributeModule,
    IsForkAttributeModule,
    IsSwirlAttributeModule,
  ],
  imports: [
    IsParallelAttributeModule,
    StrandUtilitiesModule,
    IsBoxesAttributeModule,
    IsCrossAttributeModule,
    IsBarsAttributeModule,
    IsForkAttributeModule,
    IsSwirlAttributeModule,
  ],
  providers: [],
})
export class PatternAttributesModule {}
