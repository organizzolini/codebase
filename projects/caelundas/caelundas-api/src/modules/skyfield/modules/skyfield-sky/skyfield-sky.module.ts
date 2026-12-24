import { Module } from "@nestjs/common";

import { SkyfieldBodiesModule } from "../skyfield-bodies/skyfield-bodies.module";
import { SkyfieldCatalogModule } from "../skyfield-catalog/skyfield-catalog.module";
import { SkyfieldInputModule } from "../skyfield-input/skyfield-input.module";
import { SkyfieldSiderealTimeModule } from "../skyfield-sidereal-time/skyfield-sidereal-time.module";

import { SkyfieldEclipticModule } from "./modules/skyfield-ecliptic/skyfield-ecliptic.module";
import { SkyfieldWheelModule } from "./modules/skyfield-wheel/skyfield-wheel.module";
import { SkyfieldSkyService } from "./skyfield-sky.service";

/**
 * Skyfield sky module: answers each query with its sky, from the catalog and the query's moment.
 */
@Module({
  controllers: [],
  exports: [SkyfieldSkyService],
  imports: [
    SkyfieldBodiesModule,
    SkyfieldCatalogModule,
    SkyfieldEclipticModule,
    SkyfieldInputModule,
    SkyfieldSiderealTimeModule,
    SkyfieldWheelModule,
  ],
  providers: [SkyfieldSkyService],
})
export class SkyfieldSkyModule {}
