import { Module } from "@nestjs/common";

import { SkyfieldProjectionService } from "./skyfield-projection.service";

/**
 * Skyfield projection module: projects points of the sky onto the plane the SVG is drawn on, and cuts lines where they leave the ring the window crosses.
 */
@Module({
  controllers: [],
  exports: [SkyfieldProjectionService],
  imports: [],
  providers: [SkyfieldProjectionService],
})
export class SkyfieldProjectionModule {}
