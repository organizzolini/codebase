import { Module } from "@nestjs/common";

import { SkyfieldColorsService } from "./skyfield-colors.service";

/**
 * Skyfield colors module: reads the colors a query gives and writes the SVG
 * definitions that use them.
 */
@Module({
  controllers: [],
  exports: [SkyfieldColorsService],
  imports: [],
  providers: [SkyfieldColorsService],
})
export class SkyfieldColorsModule {}
