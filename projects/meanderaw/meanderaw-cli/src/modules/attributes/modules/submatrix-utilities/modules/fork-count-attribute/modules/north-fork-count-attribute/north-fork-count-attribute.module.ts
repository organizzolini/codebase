import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { NorthForkCountAttributeService } from "./north-fork-count-attribute.service";
import { SouthForkCountAttributeService } from "./south-fork-count-attribute.service";

/**
 * Provides and exports two directional fork count evaluators.
 */
@Module({
  controllers: [],
  exports: [NorthForkCountAttributeService, SouthForkCountAttributeService],
  imports: [SubmatrixUtilitiesModule],
  providers: [NorthForkCountAttributeService, SouthForkCountAttributeService],
})
export class NorthForkCountAttributeModule {}
