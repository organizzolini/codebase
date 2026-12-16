import { Module } from "@nestjs/common";

import { MeasureRegistryModule } from "../measure-registry/measure-registry.module";

import { CatalogBuilderService } from "./catalog-builder.service";

/**
 * Catalog builder module: builds the metric catalog from the table rows and the code registry.
 */
@Module({
  controllers: [],
  exports: [CatalogBuilderService],
  imports: [MeasureRegistryModule],
  providers: [CatalogBuilderService],
})
export class CatalogBuilderModule {}
