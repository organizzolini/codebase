import { Module } from "@nestjs/common";

import { TagPathsService } from "./tag-paths.service";

/**
 * Classifies an event's raw tags into tag-tree paths. Exports
 * {@link TagPathsService}.
 */
@Module({
  controllers: [],
  exports: [TagPathsService],
  imports: [],
  providers: [TagPathsService],
})
export class TagPathsModule {}
