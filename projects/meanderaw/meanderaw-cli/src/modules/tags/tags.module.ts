import { Module } from "@nestjs/common";

import { TagDefinitionsModule } from "./modules/tag-definitions/tag-definitions.module";
import { TagsService } from "./tags.service";

/**
 * Writes every attribute of a meander into the tag graph, in a caller's transaction.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [TagDefinitionsModule],
  providers: [TagsService],
})
export class TagsModule {}
