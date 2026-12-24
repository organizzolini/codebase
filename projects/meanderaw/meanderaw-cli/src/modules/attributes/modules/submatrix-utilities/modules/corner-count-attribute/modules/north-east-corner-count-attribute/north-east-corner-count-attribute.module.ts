import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { NorthEastCornerCountAttributeService } from "./north-east-corner-count-attribute.service";
import { NorthWestCornerCountAttributeService } from "./north-west-corner-count-attribute.service";

/**
 * Provides and exports two directional corner count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    NorthEastCornerCountAttributeService,
    NorthWestCornerCountAttributeService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    NorthEastCornerCountAttributeService,
    NorthWestCornerCountAttributeService,
  ],
})
export class NorthEastCornerCountAttributeModule {}
