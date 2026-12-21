import { Module } from "@nestjs/common";

import { PathUtilitiesModule } from "../../path-utilities.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";

import { BottomBorderTouchCountCharacteristicService } from "./bottom-border-touch-count-characteristic.service";
import { TopBorderTouchCountCharacteristicService } from "./top-border-touch-count-characteristic.service";

/**
 * Provides and exports BottomBorderTouchCountCharacteristicService, TopBorderTouchCountCharacteristicService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    BottomBorderTouchCountCharacteristicService,
    TopBorderTouchCountCharacteristicService,
  ],
  imports: [ConnectivityModule, PathUtilitiesModule],
  providers: [
    BottomBorderTouchCountCharacteristicService,
    TopBorderTouchCountCharacteristicService,
  ],
})
export class BottomBorderTouchCountCharacteristicModule {}
