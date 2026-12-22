import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { MajorAspectEventService } from "./major-aspect-event.service";

/**
 * NestJS module providing MajorAspectEventService. Exports {@link MajorAspectEventService}.
 */
@Module({
  controllers: [],
  exports: [MajorAspectEventService],
  imports: [EphemerisConstantsModule, AspectsUtilitiesModule],
  providers: [MajorAspectEventService],
})
export class MajorAspectEventModule {}
