import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { EastForkCountAttributeModule } from "./modules/east-fork-count-attribute/east-fork-count-attribute.module";
import { NorthForkCountAttributeService } from "./north-fork-count-attribute.service";
import { SouthForkCountAttributeService } from "./south-fork-count-attribute.service";

/**
 * Provides and exports every 1×1 fork attribute evaluator — the four
 * orientations — as one group `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    EastForkCountAttributeModule,
    NorthForkCountAttributeService,
    SouthForkCountAttributeService,
  ],
  imports: [EastForkCountAttributeModule, SubmatrixUtilitiesModule],
  providers: [NorthForkCountAttributeService, SouthForkCountAttributeService],
})
export class NorthForkCountAttributeModule {}
