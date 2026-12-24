import { Module } from "@nestjs/common";

import { ViewsModule } from "../requests/modules/views/views.module";

import { CatalogResolver } from "./catalog.resolver";
import { CatalogService } from "./catalog.service";

/**
 * Catalog module: the groups, tags, fields, measures, metrics, OEIS sequences
 * and views a query can name.
 */
@Module({
  controllers: [],
  exports: [CatalogService],
  imports: [ViewsModule],
  providers: [CatalogResolver, CatalogService],
})
export class CatalogModule {}
