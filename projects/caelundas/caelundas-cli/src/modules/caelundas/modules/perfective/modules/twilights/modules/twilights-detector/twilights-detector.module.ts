import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { TwilightsBuilderModule } from "../twilights-builder/twilights-builder.module";

import { TwilightsDetectorService } from "./twilights-detector.service";

/**
 * NestJS module providing TwilightsDetectorService. Exports {@link TwilightsDetectorService}.
 */
@Module({
  controllers: [],
  exports: [TwilightsDetectorService],
  imports: [EphemerisModule, TwilightsBuilderModule],
  providers: [TwilightsDetectorService],
})
export class TwilightsDetectorModule {}
