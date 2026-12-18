import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Constellation, Star } from "@codebase/caelundas-db";

import { SkyfieldAspectsModule } from "./modules/skyfield-aspects/skyfield-aspects.module";
import { SkyfieldInputModule } from "./modules/skyfield-input/skyfield-input.module";
import { SkyfieldSiderealTimeModule } from "./modules/skyfield-sidereal-time/skyfield-sidereal-time.module";
import { SkyfieldSvgModule } from "./modules/skyfield-svg/skyfield-svg.module";
import { SkyfieldResolver } from "./skyfield.resolver";
import { SkyfieldService } from "./skyfield.service";

/**
 * Skyfield module: holds the star catalog the skyfield is drawn from.
 */
@Module({
  controllers: [],
  exports: [SkyfieldService],
  imports: [
    TypeOrmModule.forFeature([Star, Constellation]),
    SkyfieldAspectsModule,
    SkyfieldInputModule,
    SkyfieldSiderealTimeModule,
    SkyfieldSvgModule,
  ],
  providers: [SkyfieldResolver, SkyfieldService],
})
export class SkyfieldModule {}
