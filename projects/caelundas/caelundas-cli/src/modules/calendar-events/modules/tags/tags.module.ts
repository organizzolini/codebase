import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { TagPathsModule } from "../tag-paths/tag-paths.module";

import { TagMetadataService } from "./modules/tag-metadata/tag-metadata.service";
import { TagsService } from "./tags.service";

/**
 * Resolves the raw tag strings detectors attach to events into nodes of the
 * stored tag tree. Exports {@link TagsService}.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [CaelundasDatabaseModule, TagPathsModule],
  providers: [TagMetadataService, TagsService],
})
export class TagsModule {}
