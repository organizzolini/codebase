import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { TagMetadataService } from "./modules/tag-metadata/tag-metadata.service";
import { TagPathsService } from "./modules/tag-paths/tag-paths.service";
import { TagsService } from "./tags.service";

/**
 * Resolves the raw tag strings detectors attach to events into nodes of the
 * stored tag tree. Exports {@link TagsService}.
 */
@Module({
  controllers: [],
  exports: [TagPathsService, TagsService],
  imports: [CaelundasDatabaseModule],
  providers: [TagMetadataService, TagPathsService, TagsService],
})
export class TagsModule {}
