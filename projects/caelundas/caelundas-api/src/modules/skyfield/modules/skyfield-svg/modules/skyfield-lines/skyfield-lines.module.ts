import { Module } from "@nestjs/common";

import { SkyfieldColorsModule } from "../../../skyfield-colors/skyfield-colors.module";
import { SkyfieldProjectionModule } from "../skyfield-projection/skyfield-projection.module";

import { SkyfieldLinesService } from "./skyfield-lines.service";

/**
 * Skyfield lines module: draws the constellation figures as lines along the sky's great circles.
 */
@Module({
  controllers: [],
  exports: [SkyfieldLinesService],
  imports: [SkyfieldColorsModule, SkyfieldProjectionModule],
  providers: [SkyfieldLinesService],
})
export class SkyfieldLinesModule {}
