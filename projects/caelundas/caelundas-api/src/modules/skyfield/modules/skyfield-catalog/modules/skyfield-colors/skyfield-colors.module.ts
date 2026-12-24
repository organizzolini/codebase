import { Module } from "@nestjs/common";

import { SkyfieldColorsService } from "./skyfield-colors.service";

/**
 * Skyfield colors module: tells the color a star is drawn in.
 */
@Module({
  controllers: [],
  exports: [SkyfieldColorsService],
  imports: [],
  providers: [SkyfieldColorsService],
})
export class SkyfieldColorsModule {}
