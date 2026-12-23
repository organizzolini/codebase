import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";

import { SkyfieldAspectsModule } from "../skyfield-aspects/skyfield-aspects.module";
import { SkyfieldBodiesModule } from "../skyfield-bodies/skyfield-bodies.module";
import { SkyfieldInputModule } from "../skyfield-input/skyfield-input.module";
import { SkyfieldSiderealTimeModule } from "../skyfield-sidereal-time/skyfield-sidereal-time.module";
import { SkyfieldSkyModule } from "../skyfield-sky/skyfield-sky.module";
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
    TypeOrmModule.forFeature([Star, Constellation, ConstellationBoundary]),
    SkyfieldAspectsModule,
    SkyfieldBodiesModule,
    SkyfieldInputModule,
    SkyfieldSiderealTimeModule,
    SkyfieldSkyModule,
    SkyfieldSvgModule,
  ],
  providers: [SkyfieldCatalogService],
})
export class SkyfieldCatalogModule {}
