import { Module } from "@nestjs/common";

import { MathModule } from "../../../../../../../ephemeris/modules/math/math.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { QuintupleAspectsComposerService } from "./quintuple-aspects-composer.service";
import { QuintupleAspectsService } from "./quintuple-aspects.service";

/**
 * NestJS module for 5-body compound aspect pattern detection.
 * Exports {@link QuintupleAspectsService} which identifies Pentagram configurations
 * from quintile (72°) aspects among five celestial bodies.
 */
@Module({
  controllers: [],
  exports: [QuintupleAspectsService],
  imports: [MathModule, AspectsUtilitiesModule, ProgressiveUtilitiesModule],
  providers: [QuintupleAspectsComposerService, QuintupleAspectsService],
})
export class QuintupleAspectsModule {}
