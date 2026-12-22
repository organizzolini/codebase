import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { AspectEventFormattingService } from "./aspect-event-formatting.service";

/**
 * Aspect event formatting module: centralized formatter for aspect-phase markers and aspect calendar event payloads.
 */
@Module({
  controllers: [],
  exports: [AspectEventFormattingService],
  imports: [EphemerisConstantsModule],
  providers: [AspectEventFormattingService],
})
export class AspectEventFormattingModule {}
