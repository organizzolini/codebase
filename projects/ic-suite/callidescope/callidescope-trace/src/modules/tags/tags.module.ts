import { Module } from "@nestjs/common";

import { TagsService } from "./tags.service";

/** Provides JSX tag classification through the trace package. */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [],
  providers: [TagsService],
})
export class TagsModule {}
