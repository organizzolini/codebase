import { Module } from "@nestjs/common";

import { SkyfieldSkyModule } from "./modules/skyfield-sky/skyfield-sky.module";
import { SkyfieldResolver } from "./skyfield.resolver";

/**
 * Skyfield module: serves the `skyfield` query from `SkyfieldSkyModule`.
 */
@Module({
  controllers: [],
  exports: [SkyfieldSkyModule],
  imports: [SkyfieldSkyModule],
  providers: [SkyfieldResolver],
})
export class SkyfieldModule {}
