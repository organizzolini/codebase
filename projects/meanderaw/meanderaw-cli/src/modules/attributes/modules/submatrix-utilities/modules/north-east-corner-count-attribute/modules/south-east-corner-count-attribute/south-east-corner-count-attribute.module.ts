import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { SouthEastCornerCountAttributeService } from "./south-east-corner-count-attribute.service";
import { SouthWestCornerCountAttributeService } from "./south-west-corner-count-attribute.service";

/**
 * Provides and exports two directional corner count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    SouthEastCornerCountAttributeService,
    SouthWestCornerCountAttributeService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    SouthEastCornerCountAttributeService,
    SouthWestCornerCountAttributeService,
  ],
})
export class SouthEastCornerCountAttributeModule {}
