import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";

import { SkyfieldColorsModule } from "./modules/skyfield-colors/skyfield-colors.module";
import { SkyfieldLinesModule } from "./modules/skyfield-lines/skyfield-lines.module";
import { SkyfieldCatalogService } from "./skyfield-catalog.service";

/**
 * Skyfield catalog module: holds the stars, constellation figures and borders, read once at startup.
 */
@Module({
  controllers: [],
  exports: [SkyfieldCatalogService],
  imports: [
    TypeOrmModule.forFeature([Star, Constellation, ConstellationBoundary]),
    SkyfieldColorsModule,
    SkyfieldLinesModule,
  ],
  providers: [SkyfieldCatalogService],
})
export class SkyfieldCatalogModule {}
