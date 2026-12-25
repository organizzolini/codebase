import { Module } from "@nestjs/common";

import { ConnectivityModule } from "../connectivity/connectivity.module";

import { EndUtilitiesService } from "./end-utilities.service";
import { EndsAreLatticeNeighborsAttributeService } from "./ends-are-lattice-neighbors-attribute.service";
import { EndsOnBorderRulesAttributeService } from "./ends-on-border-rules-attribute.service";

/**
 * Provides and exports every free-end attribute evaluator — how a
 * Code's exactly two free ends sit relative to the lattice and the band's
 * own border rules — as one group `AttributesModule` imports and
 * re-exports. It imports `ConnectivityModule` for the one shared
 * `ConnectivityService` rather than providing its own.
 */
@Module({
  controllers: [],
  exports: [
    EndUtilitiesService,
    EndsAreLatticeNeighborsAttributeService,
    EndsOnBorderRulesAttributeService,
  ],
  imports: [ConnectivityModule],
  providers: [
    EndsAreLatticeNeighborsAttributeService,
    EndsOnBorderRulesAttributeService,
    EndUtilitiesService,
  ],
})
export class EndUtilitiesModule {}
