import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { ForkCountAttributeService } from "./fork-count-attribute.service";
import { EastForkCountAttributeModule } from "./modules/east-fork-count-attribute/east-fork-count-attribute.module";
import { NorthForkCountAttributeModule } from "./modules/north-fork-count-attribute/north-fork-count-attribute.module";

/**
 * Provides and exports every 1×1 fork attribute evaluator — the four
 * orientations, named by stem, and their sum — as one group
 * `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    EastForkCountAttributeModule,
    NorthForkCountAttributeModule,
    ForkCountAttributeService,
  ],
  imports: [
    EastForkCountAttributeModule,
    NorthForkCountAttributeModule,
    SubmatrixUtilitiesModule,
  ],
  providers: [ForkCountAttributeService],
})
export class ForkCountAttributeModule {}
