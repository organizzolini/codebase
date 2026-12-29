import { Module } from "@nestjs/common";

import { PointUtilitiesModule } from "../../../submatrix-utilities/modules/point-utilities/point-utilities.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";

import { ReversesAtItsTightestTurnAttributeService } from "./reverses-at-its-tightest-turn-attribute.service";

/**
 * Provides and exports ReversesAtItsTightestTurnAttributeService.
 */
@Module({
  controllers: [],
  exports: [ReversesAtItsTightestTurnAttributeService],
  imports: [ConnectivityModule, PointUtilitiesModule],
  providers: [ReversesAtItsTightestTurnAttributeService],
})
export class ReversesAtItsTightestTurnAttributeModule {}
