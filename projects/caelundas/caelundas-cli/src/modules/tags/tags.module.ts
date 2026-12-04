import { Module } from "@nestjs/common";

import { TagClassifierService } from "./modules/classification/tag-classifier.service";
import { TagsService } from "./tags.service";

/**
 * Resolves the raw tag strings detectors attach to events into nodes of the
 * stored tag tree. Exports {@link TagsService}.
 */
@Module({
  controllers: [],
  exports: [TagClassifierService, TagsService],
  imports: [],
  providers: [TagClassifierService, TagsService],
})
export class TagsModule {}
