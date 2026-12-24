import { Module } from "@nestjs/common";

import { SkyfieldEclipticService } from "./skyfield-ecliptic.service";

/**
 * Skyfield ecliptic module: traces the ecliptic, the zodiac signs along it, and lines across it.
 */
@Module({
  controllers: [],
  exports: [SkyfieldEclipticService],
  imports: [],
  providers: [SkyfieldEclipticService],
})
export class SkyfieldEclipticModule {}
