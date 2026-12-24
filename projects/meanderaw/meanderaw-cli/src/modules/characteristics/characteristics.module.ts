import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { CodeModule } from "@codebase/meanderaw-core";

import { CharacteristicsService } from "./characteristics.service";
import { CharacteristicContextModule } from "./modules/characteristic-context/characteristic-context.module";
import { ComparisonCharacteristicsModule } from "./modules/comparison-characteristics/comparison-characteristics.module";
import { IsClosedLoopCharacteristicModule } from "./modules/compound-utilities/modules/is-closed-loop-characteristic/is-closed-loop-characteristic.module";
import { PatternCharacteristicsModule } from "./modules/compound-utilities/modules/strand-utilities/pattern-characteristics.module";
import { BettiNumber0CountCharacteristicModule } from "./modules/path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { EndUtilitiesModule } from "./modules/path-utilities/modules/end-utilities/end-utilities.module";
import { InflectionCountCharacteristicModule } from "./modules/path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.module";
import { TileCrossingComponentDeltaCountCharacteristicModule } from "./modules/path-utilities/modules/tile-crossing-component-delta-count-characteristic/tile-crossing-component-delta-count-characteristic.module";
import { CornerCountCharacteristicModule } from "./modules/submatrix-utilities/modules/corner-count-characteristic/corner-count-characteristic.module";
import { CrossCountCharacteristicModule } from "./modules/submatrix-utilities/modules/cross-count-characteristic/cross-count-characteristic.module";
import { EmbeddedUCountCharacteristicModule } from "./modules/submatrix-utilities/modules/embedded-u-count-characteristic/embedded-u-count-characteristic.module";
import { ForkCountCharacteristicModule } from "./modules/submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.module";
import { LetterCharacteristicsModule } from "./modules/submatrix-utilities/modules/letter-utilities/letter-characteristics.module";
import { PointCharacteristicsModule } from "./modules/submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { RectangleUtilitiesModule } from "./modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.module";
import { RunUtilitiesModule } from "./modules/submatrix-utilities/modules/run-utilities/run-utilities.module";

/**
 * Computes Characteristics from a Code alone, with no grid, SVG, filesystem or database.
 * `DrawRecordService` uses it to fill a row's Characteristics from its reading.
 *
 * Evaluators live in category group modules, which this module re-exports.
 * `CharacteristicsService` discovers them through `DiscoveryModule`.
 */
@Module({
  controllers: [],
  exports: [
    CharacteristicContextModule,
    CharacteristicsService,
    ComparisonCharacteristicsModule,
    CornerCountCharacteristicModule,
    CrossCountCharacteristicModule,
    EmbeddedUCountCharacteristicModule,
    EndUtilitiesModule,
    PatternCharacteristicsModule,
    ForkCountCharacteristicModule,
    LetterCharacteristicsModule,
    PointCharacteristicsModule,
    RectangleUtilitiesModule,
    RunUtilitiesModule,
    IsClosedLoopCharacteristicModule,
    TileCrossingComponentDeltaCountCharacteristicModule,
    BettiNumber0CountCharacteristicModule,
    InflectionCountCharacteristicModule,
  ],
  imports: [
    CharacteristicContextModule,
    CodeModule,
    ComparisonCharacteristicsModule,
    CornerCountCharacteristicModule,
    CrossCountCharacteristicModule,
    DiscoveryModule,
    EmbeddedUCountCharacteristicModule,
    EndUtilitiesModule,
    PatternCharacteristicsModule,
    ForkCountCharacteristicModule,
    LetterCharacteristicsModule,
    PointCharacteristicsModule,
    RectangleUtilitiesModule,
    RunUtilitiesModule,
    IsClosedLoopCharacteristicModule,
    TileCrossingComponentDeltaCountCharacteristicModule,
    BettiNumber0CountCharacteristicModule,
    InflectionCountCharacteristicModule,
  ],
  providers: [CharacteristicsService],
})
export class CharacteristicsModule {}
