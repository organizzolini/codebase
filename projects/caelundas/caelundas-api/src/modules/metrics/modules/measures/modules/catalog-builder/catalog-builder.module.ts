import { Module } from "@nestjs/common";

import { CatalogBuilderService } from "./catalog-builder.service";

/**
 * Catalog builder module: builds the metric catalog from the table rows and the code registry.
 */
@Module({
  controllers: [],
  exports: [CatalogBuilderService],
  imports: [],
  providers: [CatalogBuilderService],
})
export class CatalogBuilderModule {}
