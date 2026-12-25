import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { NorthEdgeCountAttributeService } from "./north-edge-count-attribute.service";
import { SouthEdgeCountAttributeService } from "./south-edge-count-attribute.service";

/**
 * Provides and exports two directional edge count evaluators.
 */
@Module({
  controllers: [],
  exports: [NorthEdgeCountAttributeService, SouthEdgeCountAttributeService],
  imports: [SubmatrixUtilitiesModule],
  providers: [NorthEdgeCountAttributeService, SouthEdgeCountAttributeService],
})
export class NorthEdgeCountAttributeModule {}
