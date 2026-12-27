import { Module } from "@nestjs/common";

import { PointUtilitiesModule } from "../../../submatrix-utilities/modules/point-utilities/point-utilities.module";
import { PathUtilitiesModule } from "../../path-utilities.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";

import { ReversesAtItsTightestTurnAttributeService } from "./reverses-at-its-tightest-turn-attribute.service";
import { TightestTurnCountAttributeService } from "./tightest-turn-count-attribute.service";

/**
 * Provides and exports ReversesAtItsTightestTurnAttributeService, TightestTurnCountAttributeService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ReversesAtItsTightestTurnAttributeService,
    TightestTurnCountAttributeService,
  ],
  imports: [ConnectivityModule, PathUtilitiesModule, PointUtilitiesModule],
  providers: [
    ReversesAtItsTightestTurnAttributeService,
    TightestTurnCountAttributeService,
  ],
})
export class ReversesAtItsTightestTurnAttributeModule {}
