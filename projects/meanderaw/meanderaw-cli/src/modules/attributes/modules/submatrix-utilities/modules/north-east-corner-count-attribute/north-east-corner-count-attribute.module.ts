import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { SouthEastCornerCountAttributeModule } from "./modules/south-east-corner-count-attribute/south-east-corner-count-attribute.module";
import { NorthEastCornerCountAttributeService } from "./north-east-corner-count-attribute.service";
import { NorthWestCornerCountAttributeService } from "./north-west-corner-count-attribute.service";

/**
 * Provides and exports every 1×1 corner attribute evaluator — the four
 * orientations — as one group `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    SouthEastCornerCountAttributeModule,
    NorthEastCornerCountAttributeService,
    NorthWestCornerCountAttributeService,
  ],
  imports: [SouthEastCornerCountAttributeModule, SubmatrixUtilitiesModule],
  providers: [
    NorthEastCornerCountAttributeService,
    NorthWestCornerCountAttributeService,
  ],
})
export class NorthEastCornerCountAttributeModule {}
