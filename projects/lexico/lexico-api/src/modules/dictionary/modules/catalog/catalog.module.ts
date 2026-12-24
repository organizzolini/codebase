import { Module } from "@nestjs/common";

import { CatalogResolver } from "./catalog.resolver";
import { CatalogService } from "./catalog.service";

/**
 * Catalog module: everything a dictionary query can name.
 */
@Module({
  controllers: [],
  exports: [CatalogService],
  imports: [],
  providers: [CatalogResolver, CatalogService],
})
export class CatalogModule {}
