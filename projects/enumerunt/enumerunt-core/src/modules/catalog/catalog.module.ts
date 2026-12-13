import { Module } from "@nestjs/common";

import { CatalogService } from "./catalog.service";

/**
 * Hosts the reference catalog of tags, groups, fields, measures, metrics and OEIS sequences.
 */
@Module({
  controllers: [],
  exports: [CatalogService],
  imports: [],
  providers: [CatalogService],
})
export class CatalogModule {}
