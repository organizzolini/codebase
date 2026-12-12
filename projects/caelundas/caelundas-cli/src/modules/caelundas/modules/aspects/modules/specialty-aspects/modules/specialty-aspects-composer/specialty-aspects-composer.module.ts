import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { SpecialtyAspectsComposerService } from "./specialty-aspects-composer.service";

/**
 * NestJS module providing SpecialtyAspectsComposerService. Exports {@link SpecialtyAspectsComposerService}.
 */
@Module({
  controllers: [],
  exports: [SpecialtyAspectsComposerService],
  imports: [EphemerisModule],
  providers: [SpecialtyAspectsComposerService],
})
export class SpecialtyAspectsComposerModule {}
