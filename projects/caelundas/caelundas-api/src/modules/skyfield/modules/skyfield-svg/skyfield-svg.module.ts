import { Module } from "@nestjs/common";

import { SkyfieldColorsModule } from "../skyfield-colors/skyfield-colors.module";

import { SkyfieldAlmanacModule } from "./modules/skyfield-almanac/skyfield-almanac.module";
import { SkyfieldBoundariesModule } from "./modules/skyfield-boundaries/skyfield-boundaries.module";
import { SkyfieldEclipticModule } from "./modules/skyfield-ecliptic/skyfield-ecliptic.module";
import { SkyfieldLinesModule } from "./modules/skyfield-lines/skyfield-lines.module";
import { SkyfieldOptionsModule } from "./modules/skyfield-options/skyfield-options.module";
import { SkyfieldStarsModule } from "./modules/skyfield-stars/skyfield-stars.module";
import { SkyfieldViewModule } from "./modules/skyfield-view/skyfield-view.module";
import { SkyfieldSvgService } from "./skyfield-svg.service";

/**
 * Skyfield svg module: builds the skyfield's SVG from the services that frame, draw and color its parts.
 */
@Module({
  controllers: [],
  exports: [SkyfieldSvgService],
  imports: [
    SkyfieldAlmanacModule,
    SkyfieldBoundariesModule,
    SkyfieldColorsModule,
    SkyfieldEclipticModule,
    SkyfieldLinesModule,
    SkyfieldOptionsModule,
    SkyfieldStarsModule,
    SkyfieldViewModule,
  ],
  providers: [SkyfieldSvgService],
})
export class SkyfieldSvgModule {}
