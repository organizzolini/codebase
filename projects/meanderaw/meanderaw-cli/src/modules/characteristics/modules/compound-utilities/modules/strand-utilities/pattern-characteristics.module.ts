import { Module } from "@nestjs/common";

import { IsBarsCharacteristicModule } from "../is-bars-characteristic/is-bars-characteristic.module";
import { IsBoxesCharacteristicModule } from "../is-boxes-characteristic/is-boxes-characteristic.module";
import { IsCrossCharacteristicModule } from "../is-cross-characteristic/is-cross-characteristic.module";
import { IsForkCharacteristicModule } from "../is-fork-characteristic/is-fork-characteristic.module";
import { IsParallelCharacteristicModule } from "../is-parallel-characteristic/is-parallel-characteristic.module";
import { IsSwirlCharacteristicModule } from "../is-swirl-characteristic/is-swirl-characteristic.module";

import { StrandUtilitiesModule } from "./strand-utilities.module";

/**
 * Provides and exports every compound pattern characteristic evaluator, one boolean per
 * named pattern, through one module per group of patterns.
 */
@Module({
  controllers: [],
  exports: [
    IsParallelCharacteristicModule,
    StrandUtilitiesModule,
    IsBoxesCharacteristicModule,
    IsCrossCharacteristicModule,
    IsBarsCharacteristicModule,
    IsForkCharacteristicModule,
    IsSwirlCharacteristicModule,
  ],
  imports: [
    IsParallelCharacteristicModule,
    StrandUtilitiesModule,
    IsBoxesCharacteristicModule,
    IsCrossCharacteristicModule,
    IsBarsCharacteristicModule,
    IsForkCharacteristicModule,
    IsSwirlCharacteristicModule,
  ],
  providers: [],
})
export class PatternCharacteristicsModule {}
