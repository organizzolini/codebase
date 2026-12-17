import { Module } from "@nestjs/common";

import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { PathUtilitiesModule } from "../../path-utilities.module";
import { BottomBorderTouchCountCharacteristicModule } from "../bottom-border-touch-count-characteristic/bottom-border-touch-count-characteristic.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ReversesAtItsTightestTurnCharacteristicModule } from "../reverses-at-its-tightest-turn-characteristic/reverses-at-its-tightest-turn-characteristic.module";

import { InflectionCountCharacteristicService } from "./inflection-count-characteristic.service";
import { MaxMonotonicTurnLengthCharacteristicService as MaximumMonotonicTurnLengthCharacteristicService } from "./max-monotonic-turn-length-characteristic.service";
import { TotalTurnCountCharacteristicService } from "./total-turn-count-characteristic.service";

/**
 * Provides and exports every turn-dynamics path characteristic evaluator, re-exported as one
 * group. It imports `ConnectivityModule` and `PointCharacteristicsModule` for their shared
 * services rather than providing copies.
 */
@Module({
  controllers: [],
  exports: [
    BottomBorderTouchCountCharacteristicModule,
    InflectionCountCharacteristicService,
    MaximumMonotonicTurnLengthCharacteristicService,
    ReversesAtItsTightestTurnCharacteristicModule,
    TotalTurnCountCharacteristicService,
  ],
  imports: [
    BottomBorderTouchCountCharacteristicModule,
    ConnectivityModule,
    PathUtilitiesModule,
    PointCharacteristicsModule,
    ReversesAtItsTightestTurnCharacteristicModule,
  ],
  providers: [
    InflectionCountCharacteristicService,
    MaximumMonotonicTurnLengthCharacteristicService,
    TotalTurnCountCharacteristicService,
  ],
})
export class InflectionCountCharacteristicModule {}
