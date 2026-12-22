import { Module } from "@nestjs/common";

import { SkyfieldColorsModule } from "../../../skyfield-colors/skyfield-colors.module";
import { SkyfieldProjectionModule } from "../skyfield-projection/skyfield-projection.module";

import { SkyfieldBoundariesService } from "./skyfield-boundaries.service";

/**
 * Skyfield boundaries module: draws the IAU constellation borders as curves along the sky's right ascension and declination.
 */
@Module({
  controllers: [],
  exports: [SkyfieldBoundariesService],
  imports: [SkyfieldColorsModule, SkyfieldProjectionModule],
  providers: [SkyfieldBoundariesService],
})
export class SkyfieldBoundariesModule {}
