import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";

import { SpecialtyAspectsProgressiveService } from "./specialty-aspects-progressive.service";

/**
 * NestJS module providing SpecialtyAspectsProgressiveService. Exports {@link SpecialtyAspectsProgressiveService}.
 */
@Module({
  controllers: [],
  exports: [SpecialtyAspectsProgressiveService],
  imports: [ProgressiveUtilitiesModule],
  providers: [SpecialtyAspectsProgressiveService],
})
export class SpecialtyAspectsProgressiveModule {}
