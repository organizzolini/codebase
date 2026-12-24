import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { EastEdgeCountAttributeService } from "./east-edge-count-attribute.service";
import { WestEdgeCountAttributeService } from "./west-edge-count-attribute.service";

/**
 * Provides and exports two directional edge count evaluators.
 */
@Module({
  controllers: [],
  exports: [EastEdgeCountAttributeService, WestEdgeCountAttributeService],
  imports: [SubmatrixUtilitiesModule],
  providers: [EastEdgeCountAttributeService, WestEdgeCountAttributeService],
})
export class EastEdgeCountAttributeModule {}
