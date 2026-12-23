import { Module } from "@nestjs/common";

import { SkyfieldColorsModule } from "../skyfield-colors/skyfield-colors.module";
import { SkyfieldInputModule } from "../skyfield-input/skyfield-input.module";
import { SkyfieldAlmanacModule } from "../skyfield-svg/modules/skyfield-almanac/skyfield-almanac.module";
import { SkyfieldBoundariesModule } from "../skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.module";
import { SkyfieldEclipticModule } from "../skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.module";
import { SkyfieldLinesModule } from "../skyfield-svg/modules/skyfield-lines/skyfield-lines.module";

import { SkyfieldSkyService } from "./skyfield-sky.service";

/**
 * Skyfield sky module: assembles the sky as equatorial data from the services that build its curves.
 */
@Module({
  controllers: [],
  exports: [SkyfieldSkyService],
  imports: [
    SkyfieldAlmanacModule,
    SkyfieldBoundariesModule,
    SkyfieldColorsModule,
    SkyfieldEclipticModule,
    SkyfieldInputModule,
    SkyfieldLinesModule,
  ],
  providers: [SkyfieldSkyService],
})
export class SkyfieldSkyModule {}
