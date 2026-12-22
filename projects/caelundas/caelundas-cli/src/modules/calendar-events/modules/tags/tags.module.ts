import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { TagParentsModule } from "../tag-paths/modules/tag-parents/tag-parents.module";
import { TagPathsModule } from "../tag-paths/tag-paths.module";

import { TagMetadataModule } from "./modules/tag-metadata/tag-metadata.module";
import { TagsService } from "./tags.service";

/**
 * Resolves the raw tag strings detectors attach to events into nodes of the
 * stored tag tree. Exports {@link TagsService}.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [
    CaelundasDatabaseModule,
    TagMetadataModule,
    TagParentsModule,
    TagPathsModule,
  ],
  providers: [TagsService],
})
export class TagsModule {}
