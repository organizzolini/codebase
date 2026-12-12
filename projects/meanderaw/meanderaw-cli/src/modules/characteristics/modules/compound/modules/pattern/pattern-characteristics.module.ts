import { Module } from "@nestjs/common";

import { BentStrandsModule } from "./modules/bent-strands/bent-strands.module";
import { ChainWindingsModule } from "./modules/chain-windings/chain-windings.module";
import { ClaspWindingsModule } from "./modules/clasp-windings/clasp-windings.module";
import { CombJunctionsModule } from "./modules/comb-junctions/comb-junctions.module";
import { CrossingJunctionsModule } from "./modules/crossing-junctions/crossing-junctions.module";
import { StraightStrandsModule } from "./modules/straight-strands/straight-strands.module";
import { TreeJunctionsModule } from "./modules/tree-junctions/tree-junctions.module";
import { WhirlWindingsModule } from "./modules/whirl-windings/whirl-windings.module";

/**
 * Provides and exports every compound pattern characteristic evaluator, one boolean per
 * named pattern, through one module per group of patterns.
 */
@Module({
  controllers: [],
  exports: [
    BentStrandsModule,
    ChainWindingsModule,
    ClaspWindingsModule,
    CombJunctionsModule,
    CrossingJunctionsModule,
    StraightStrandsModule,
    TreeJunctionsModule,
    WhirlWindingsModule,
  ],
  imports: [
    BentStrandsModule,
    ChainWindingsModule,
    ClaspWindingsModule,
    CombJunctionsModule,
    CrossingJunctionsModule,
    StraightStrandsModule,
    TreeJunctionsModule,
    WhirlWindingsModule,
  ],
  providers: [],
})
export class PatternCharacteristicsModule {}
