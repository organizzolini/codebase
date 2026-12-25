import { Module } from "@nestjs/common";

import { ConnectivityModule } from "../connectivity/connectivity.module";

import { TileCrossingComponentDeltaCountAttributeService } from "./tile-crossing-component-delta-count-attribute.service";
import { TileCrossingCountAttributeService } from "./tile-crossing-count-attribute.service";
import { TileCrossingCycleCountAttributeService } from "./tile-crossing-cycle-count-attribute.service";

/**
 * Provides and exports every tile crossing path attribute evaluator —
 * what crosses the join between a tile's last column and its first — as one
 * group `AttributesModule` imports and re-exports. It imports
 * `ConnectivityModule` for the one shared `ConnectivityService` rather than
 * providing its own.
 */
@Module({
  controllers: [],
  exports: [
    TileCrossingComponentDeltaCountAttributeService,
    TileCrossingCountAttributeService,
    TileCrossingCycleCountAttributeService,
  ],
  imports: [ConnectivityModule],
  providers: [
    TileCrossingComponentDeltaCountAttributeService,
    TileCrossingCountAttributeService,
    TileCrossingCycleCountAttributeService,
  ],
})
export class TileCrossingComponentDeltaCountAttributeModule {}
