import { Module } from "@nestjs/common";

import { EndCharacteristicsModule } from "../../../../../path/modules/end/end-characteristics.module";
import { TopologyCharacteristicsModule } from "../../../../../path/modules/topology/topology-characteristics.module";
import { TurnCharacteristicsModule } from "../../../../../path/modules/turn/turn-characteristics.module";
import { RunCharacteristicsModule } from "../../../../../submatrix/modules/run/run-characteristics.module";
import { CompoundUtilitiesModule } from "../../../../compound-utilities.module";

import { IsBoxesCharacteristicService } from "./is-boxes-characteristic.service";
import { IsClaspsCharacteristicService } from "./is-clasps-characteristic.service";

/**
 * Provides and exports the clasp windings pattern characteristic evaluators.
 */
@Module({
  controllers: [],
  exports: [IsBoxesCharacteristicService, IsClaspsCharacteristicService],
  imports: [
    CompoundUtilitiesModule,
    EndCharacteristicsModule,
    RunCharacteristicsModule,
    TopologyCharacteristicsModule,
    TurnCharacteristicsModule,
  ],
  providers: [IsBoxesCharacteristicService, IsClaspsCharacteristicService],
})
export class ClaspWindingsModule {}
