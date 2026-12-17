import { Module } from "@nestjs/common";

import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { PathUtilitiesModule } from "../../path-utilities.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";

import { ReversesAtItsTightestTurnCharacteristicService } from "./reverses-at-its-tightest-turn-characteristic.service";
import { TightestTurnCountCharacteristicService } from "./tightest-turn-count-characteristic.service";

/**
 * Provides and exports ReversesAtItsTightestTurnCharacteristicService, TightestTurnCountCharacteristicService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ReversesAtItsTightestTurnCharacteristicService,
    TightestTurnCountCharacteristicService,
  ],
  imports: [
    ConnectivityModule,
    PathUtilitiesModule,
    PointCharacteristicsModule,
  ],
  providers: [
    ReversesAtItsTightestTurnCharacteristicService,
    TightestTurnCountCharacteristicService,
  ],
})
export class ReversesAtItsTightestTurnCharacteristicModule {}
