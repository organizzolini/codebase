import { Module } from "@nestjs/common";

import { CatalogService } from "./catalog.service";
import { BucketsModule } from "./modules/buckets/buckets.module";
import { FieldsModule } from "./modules/fields/fields.module";
import { TagsModule } from "./modules/tags/tags.module";

/**
 * Hosts the reference catalog of tags, buckets, fields, measures, metrics and OEIS sequences.
 */
@Module({
  controllers: [],
  exports: [CatalogService],
  imports: [BucketsModule, FieldsModule, TagsModule],
  providers: [CatalogService],
})
export class CatalogModule {}
