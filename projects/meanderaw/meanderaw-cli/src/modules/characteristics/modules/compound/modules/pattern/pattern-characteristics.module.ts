import { Module } from "@nestjs/common";

import { EndCharacteristicsModule } from "../../../path/modules/end/end-characteristics.module";
import { TileCrossingCharacteristicsModule } from "../../../path/modules/tile-crossing/tile-crossing-characteristics.module";
import { TopologyCharacteristicsModule } from "../../../path/modules/topology/topology-characteristics.module";
import { TurnCharacteristicsModule } from "../../../path/modules/turn/turn-characteristics.module";
import { CornerCharacteristicsModule } from "../../../submatrix/modules/corner/corner-characteristics.module";
import { CrossCharacteristicsModule } from "../../../submatrix/modules/cross/cross-characteristics.module";
import { EmbeddedCharacteristicsModule } from "../../../submatrix/modules/embedded/embedded-characteristics.module";
import { ForkCharacteristicsModule } from "../../../submatrix/modules/fork/fork-characteristics.module";
import { PointCharacteristicsModule } from "../../../submatrix/modules/point/point-characteristics.module";
import { RunCharacteristicsModule } from "../../../submatrix/modules/run/run-characteristics.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";
import { StructureCharacteristicsModule } from "../structure/structure-characteristics.module";

import { IsParallelCharacteristicService } from "./modules/bent-strands/is-parallel-characteristic.service";
import { IsSnakeCharacteristicService } from "./modules/bent-strands/is-snake-characteristic.service";
import { IsWaterfallsCharacteristicService } from "./modules/bent-strands/is-waterfalls-characteristic.service";
import { IsChainCharacteristicService } from "./modules/chain-windings/is-chain-characteristic.service";
import { IsDoubleChainCharacteristicService } from "./modules/chain-windings/is-double-chain-characteristic.service";
import { StrandUtilitiesService } from "./modules/chain-windings/strand-utilities.service";
import { IsCrossCharacteristicService } from "./modules/crossing-junctions/is-cross-characteristic.service";
import { IsMeshCharacteristicService } from "./modules/crossing-junctions/is-mesh-characteristic.service";
import { IsBarsCharacteristicService } from "./modules/straight-strands/is-bars-characteristic.service";
import { IsDotsCharacteristicService } from "./modules/straight-strands/is-dots-characteristic.service";
import { IsLinesCharacteristicService } from "./modules/straight-strands/is-lines-characteristic.service";
import { IsArcadeCharacteristicService } from "./modules/tree-junctions/is-arcade-characteristic.service";
import { IsCombCharacteristicService } from "./modules/tree-junctions/is-comb-characteristic.service";
import { IsForkCharacteristicService } from "./modules/tree-junctions/is-fork-characteristic.service";
import { IsPureTreeCharacteristicService } from "./modules/tree-junctions/is-pure-tree-characteristic.service";
import { IsBoxesCharacteristicService } from "./modules/whirl-windings/is-boxes-characteristic.service";
import { IsClaspsCharacteristicService } from "./modules/whirl-windings/is-clasps-characteristic.service";
import { IsSwirlCharacteristicService } from "./modules/whirl-windings/is-swirl-characteristic.service";
import { IsWhirlCharacteristicService } from "./modules/whirl-windings/is-whirl-characteristic.service";

/**
 * Provides and exports every compound pattern characteristic evaluator, one boolean per
 * named pattern, as one group. It imports the groups these predicates read and the shared
 * `CompoundUtilitiesModule`, and provides its own `StrandUtilitiesService`.
 */
@Module({
  controllers: [],
  exports: [
    IsArcadeCharacteristicService,
    IsBarsCharacteristicService,
    IsBoxesCharacteristicService,
    IsChainCharacteristicService,
    IsClaspsCharacteristicService,
    IsCombCharacteristicService,
    IsCrossCharacteristicService,
    IsDotsCharacteristicService,
    IsDoubleChainCharacteristicService,
    IsForkCharacteristicService,
    IsLinesCharacteristicService,
    IsMeshCharacteristicService,
    IsParallelCharacteristicService,
    IsPureTreeCharacteristicService,
    IsSnakeCharacteristicService,
    IsSwirlCharacteristicService,
    IsWaterfallsCharacteristicService,
    IsWhirlCharacteristicService,
  ],
  imports: [
    CompoundUtilitiesModule,
    CornerCharacteristicsModule,
    CrossCharacteristicsModule,
    EmbeddedCharacteristicsModule,
    EndCharacteristicsModule,
    ForkCharacteristicsModule,
    PointCharacteristicsModule,
    RunCharacteristicsModule,
    StructureCharacteristicsModule,
    TileCrossingCharacteristicsModule,
    TopologyCharacteristicsModule,
    TurnCharacteristicsModule,
  ],
  providers: [
    IsArcadeCharacteristicService,
    IsBarsCharacteristicService,
    IsBoxesCharacteristicService,
    IsChainCharacteristicService,
    IsClaspsCharacteristicService,
    IsCombCharacteristicService,
    IsCrossCharacteristicService,
    IsDotsCharacteristicService,
    IsDoubleChainCharacteristicService,
    IsForkCharacteristicService,
    IsLinesCharacteristicService,
    IsMeshCharacteristicService,
    IsParallelCharacteristicService,
    IsPureTreeCharacteristicService,
    IsSnakeCharacteristicService,
    IsSwirlCharacteristicService,
    IsWaterfallsCharacteristicService,
    IsWhirlCharacteristicService,
    StrandUtilitiesService,
  ],
})
export class PatternCharacteristicsModule {}
