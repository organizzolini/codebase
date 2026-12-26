import { Module } from "@nestjs/common";

import { SkyfieldLinesModule } from "../../../skyfield-catalog/modules/skyfield-lines/skyfield-lines.module";

import { SkyfieldEclipticService } from "./skyfield-ecliptic.service";

/**
 * Skyfield ecliptic module: traces the ecliptic, the zodiac signs along it, and lines across it.
 */
@Module({
  controllers: [],
  exports: [SkyfieldEclipticService],
  imports: [SkyfieldLinesModule],
  providers: [SkyfieldEclipticService],
})
export class SkyfieldEclipticModule {}
