import { Module } from "@nestjs/common";

import { SectionFitService } from "./section-fit.service";

/**
 * Fits the section of what a branch changed within a character limit.
 */
@Module({
  controllers: [],
  exports: [SectionFitService],
  imports: [],
  providers: [SectionFitService],
})
export class SectionFitModule {}
