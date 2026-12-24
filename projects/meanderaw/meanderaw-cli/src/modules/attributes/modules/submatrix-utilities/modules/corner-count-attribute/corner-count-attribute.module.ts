import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { CornerCountAttributeService } from "./corner-count-attribute.service";
import { NorthEastCornerCountAttributeModule } from "./modules/north-east-corner-count-attribute/north-east-corner-count-attribute.module";
import { SouthEastCornerCountAttributeModule } from "./modules/south-east-corner-count-attribute/south-east-corner-count-attribute.module";

/**
 * Provides and exports every 1×1 corner attribute evaluator — the four
 * orientations and their sum — as one group `AttributesModule` imports
 * and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    NorthEastCornerCountAttributeModule,
    SouthEastCornerCountAttributeModule,
    CornerCountAttributeService,
  ],
  imports: [
    NorthEastCornerCountAttributeModule,
    SouthEastCornerCountAttributeModule,
    SubmatrixUtilitiesModule,
  ],
  providers: [CornerCountAttributeService],
})
export class CornerCountAttributeModule {}
