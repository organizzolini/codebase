import { Module } from "@nestjs/common";

import { SkyfieldProjectionModule } from "../skyfield-projection/skyfield-projection.module";

import { SkyfieldAlmanacService } from "./skyfield-almanac.service";

/**
 * Draws almanac overlays on the skyfield: body motion/phase glows, Sun–Moon eclipse chords, Wheel of the Year pie boundaries, and sign subdivisions.
 */
@Module({
  controllers: [],
  exports: [SkyfieldAlmanacService],
  imports: [SkyfieldProjectionModule],
  providers: [SkyfieldAlmanacService],
})
export class SkyfieldAlmanacModule {}
