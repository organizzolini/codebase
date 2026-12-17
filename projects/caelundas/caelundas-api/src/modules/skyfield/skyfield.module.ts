import { Module } from "@nestjs/common";

import { SkyfieldCatalogModule } from "./modules/skyfield-catalog/skyfield-catalog.module";
import { SkyfieldResolver } from "./skyfield.resolver";

/**
 * Skyfield module: serves the `skyfield` query from `SkyfieldCatalogModule`.
 */
@Module({
  controllers: [],
  exports: [SkyfieldCatalogModule],
  imports: [SkyfieldCatalogModule],
  providers: [SkyfieldResolver],
})
export class SkyfieldModule {}
