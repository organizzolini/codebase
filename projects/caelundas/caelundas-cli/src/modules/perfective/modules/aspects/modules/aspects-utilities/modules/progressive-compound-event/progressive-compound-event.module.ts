import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { ProgressiveCompoundEventService } from "./progressive-compound-event.service";

/**
 * Progressive compound event module: provides the event formatting behind compound spans.
 */
@Module({
  controllers: [],
  exports: [ProgressiveCompoundEventService],
  imports: [EphemerisConstantsModule],
  providers: [ProgressiveCompoundEventService],
})
export class ProgressiveCompoundEventModule {}
