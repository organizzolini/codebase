import { Module } from "@nestjs/common";

import { TagMetadataService } from "./tag-metadata.service";

/**
 * Tag metadata module: reads the menu flags, icon and note a tag node is stored with.
 */
@Module({
  controllers: [],
  exports: [TagMetadataService],
  imports: [],
  providers: [TagMetadataService],
})
export class TagMetadataModule {}
