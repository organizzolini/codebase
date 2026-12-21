import { Module } from "@nestjs/common";

import { SkyfieldProjectionModule } from "../skyfield-projection/skyfield-projection.module";

import { SkyfieldStarsService } from "./skyfield-stars.service";

/**
 * Skyfield stars module: draws the stars: which are bright enough and on a ring the window crosses, how big and what color each is, and how they group into SVG markup.
 */
@Module({
  controllers: [],
  exports: [SkyfieldStarsService],
  imports: [SkyfieldProjectionModule],
  providers: [SkyfieldStarsService],
})
export class SkyfieldStarsModule {}
