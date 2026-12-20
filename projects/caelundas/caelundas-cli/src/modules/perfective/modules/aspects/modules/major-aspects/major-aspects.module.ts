import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";

import { MajorAspectsService } from "./major-aspects.service";
import { MajorAspectEventModule } from "./modules/major-aspect-event/major-aspect-event.module";
import { MajorAspectProgressiveModule } from "./modules/major-aspect-progressive/major-aspect-progressive.module";

/**
 * NestJS module for major aspect event detection.
 * Exports {@link MajorAspectsService} which detects conjunction (0°), sextile (60°),
 * square (90°), trine (120°), and opposition (180°) using an 8° orb tolerance.
 */
@Module({
  controllers: [],
  exports: [MajorAspectsService],
  imports: [
    MajorAspectProgressiveModule,
    MajorAspectEventModule,
    EphemerisModule,
    AspectsUtilitiesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [MajorAspectsService],
})
export class MajorAspectsModule {}
