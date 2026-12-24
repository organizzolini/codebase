import { Module } from "@nestjs/common";

import { PointAttributesModule } from "../../../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { PathUtilitiesModule } from "../../path-utilities.module";
import { BottomBorderTouchCountAttributeModule } from "../bottom-border-touch-count-attribute/bottom-border-touch-count-attribute.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ReversesAtItsTightestTurnAttributeModule } from "../reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.module";

import { InflectionCountAttributeService } from "./inflection-count-attribute.service";
import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "./max-monotonic-turn-length-attribute.service";
import { TotalTurnCountAttributeService } from "./total-turn-count-attribute.service";

/**
 * Provides and exports every turn-dynamics path attribute evaluator, re-exported as one
 * group. It imports `ConnectivityModule` and `PointAttributesModule` for their shared
 * services rather than providing copies.
 */
@Module({
  controllers: [],
  exports: [
    BottomBorderTouchCountAttributeModule,
    InflectionCountAttributeService,
    MaximumMonotonicTurnLengthAttributeService,
    ReversesAtItsTightestTurnAttributeModule,
    TotalTurnCountAttributeService,
  ],
  imports: [
    BottomBorderTouchCountAttributeModule,
    ConnectivityModule,
    PathUtilitiesModule,
    PointAttributesModule,
    ReversesAtItsTightestTurnAttributeModule,
  ],
  providers: [
    InflectionCountAttributeService,
    MaximumMonotonicTurnLengthAttributeService,
    TotalTurnCountAttributeService,
  ],
})
export class InflectionCountAttributeModule {}
