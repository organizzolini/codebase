import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Constellation, Star } from "@codebase/caelundas-db";

import { SkyfieldEclipticService } from "./modules/astronomy/skyfield-ecliptic.service";
import { SkyfieldProjectionService } from "./modules/astronomy/skyfield-projection.service";
import { SkyfieldSiderealTimeService } from "./modules/astronomy/skyfield-sidereal-time.service";
import { SkyfieldLinesService } from "./modules/drawing/skyfield-lines.service";
import { SkyfieldStarsService } from "./modules/drawing/skyfield-stars.service";
import { SkyfieldSvgService } from "./modules/drawing/skyfield-svg.service";
import { SkyfieldViewService } from "./modules/drawing/skyfield-view.service";
import { SkyfieldInputService } from "./modules/options/skyfield-input.service";
import { SkyfieldOptionsService } from "./modules/options/skyfield-options.service";
import { SkyfieldColorsModule } from "./modules/skyfield-colors/skyfield-colors.module";
import { SkyfieldResolver } from "./skyfield.resolver";
import { SkyfieldService } from "./skyfield.service";

/**
 * Skyfield module: holds the star catalog the skyfield is drawn from.
 */
@Module({
  controllers: [],
  exports: [SkyfieldService],
  imports: [
    SkyfieldColorsModule,
    TypeOrmModule.forFeature([Star, Constellation]),
  ],
  providers: [
    SkyfieldEclipticService,
    SkyfieldInputService,
    SkyfieldLinesService,
    SkyfieldOptionsService,
    SkyfieldProjectionService,
    SkyfieldResolver,
    SkyfieldService,
    SkyfieldSiderealTimeService,
    SkyfieldStarsService,
    SkyfieldSvgService,
    SkyfieldViewService,
  ],
})
export class SkyfieldModule {}
