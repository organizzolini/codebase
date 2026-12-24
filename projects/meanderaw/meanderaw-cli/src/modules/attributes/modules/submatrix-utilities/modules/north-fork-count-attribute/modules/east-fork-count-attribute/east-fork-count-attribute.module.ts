import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { EastForkCountAttributeService } from "./east-fork-count-attribute.service";
import { WestForkCountAttributeService } from "./west-fork-count-attribute.service";

/**
 * Provides and exports two directional fork count evaluators.
 */
@Module({
  controllers: [],
  exports: [EastForkCountAttributeService, WestForkCountAttributeService],
  imports: [SubmatrixUtilitiesModule],
  providers: [EastForkCountAttributeService, WestForkCountAttributeService],
})
export class EastForkCountAttributeModule {}
