import { Module } from "@nestjs/common";

import { SkyfieldColorsModule } from "../../../skyfield-colors/skyfield-colors.module";
import { SkyfieldProjectionModule } from "../skyfield-projection/skyfield-projection.module";

import { SkyfieldEclipticService } from "./skyfield-ecliptic.service";

/**
 * Skyfield ecliptic module: draws the ecliptic, the Sun's yearly path and the line the zodiac lies along.
 */
@Module({
  controllers: [],
  exports: [SkyfieldEclipticService],
  imports: [SkyfieldColorsModule, SkyfieldProjectionModule],
  providers: [SkyfieldEclipticService],
})
export class SkyfieldEclipticModule {}
