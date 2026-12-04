import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { TagsService } from "./tags.service";

/**
 * Resolves the raw tag strings detectors attach to events into nodes of the
 * stored tag tree. Exports {@link TagsService}.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [CaelundasDatabaseModule],
  providers: [TagsService],
})
export class TagsModule {}
