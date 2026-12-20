import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Constellation, Star } from "@codebase/caelundas-db";

import { SkyfieldInputModule } from "../skyfield-input/skyfield-input.module";
import { SkyfieldSiderealTimeModule } from "../skyfield-sidereal-time/skyfield-sidereal-time.module";
import { SkyfieldSvgModule } from "../skyfield-svg/skyfield-svg.module";

import { SkyfieldCatalogService } from "./skyfield-catalog.service";

/**
 * Skyfield catalog module: holds the star catalog and constellation segments
 * the skyfield is drawn from, cached by snapped input.
 */
@Module({
  controllers: [],
  exports: [SkyfieldCatalogService],
  imports: [
    TypeOrmModule.forFeature([Star, Constellation]),
    SkyfieldInputModule,
    SkyfieldSiderealTimeModule,
    SkyfieldSvgModule,
  ],
  providers: [SkyfieldCatalogService],
})
export class SkyfieldCatalogModule {}
