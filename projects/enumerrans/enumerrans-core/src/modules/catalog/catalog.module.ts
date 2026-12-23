import { Module } from "@nestjs/common";

import { CatalogService } from "./catalog.service";
import { BucketsModule } from "./modules/buckets/buckets.module";
import { GroupsModule } from "./modules/groups/groups.module";
import { TagsModule } from "./modules/tags/tags.module";

/**
 * Hosts the reference catalog of tags, groups, buckets, fields, measures, metrics and OEIS sequences.
 */
@Module({
  controllers: [],
  exports: [CatalogService],
  imports: [BucketsModule, GroupsModule, TagsModule],
  providers: [CatalogService],
})
export class CatalogModule {}
