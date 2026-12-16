import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { SpecialtyAspectsEventService } from "./specialty-aspects-event.service";

/**
 * NestJS module providing SpecialtyAspectsEventService. Exports {@link SpecialtyAspectsEventService}.
 */
@Module({
  controllers: [],
  exports: [SpecialtyAspectsEventService],
  imports: [AspectsUtilitiesModule, EphemerisModule],
  providers: [SpecialtyAspectsEventService],
})
export class SpecialtyAspectsEventModule {}
