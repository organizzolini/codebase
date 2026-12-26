import { Module } from "@nestjs/common";

import { ReadRepliesService } from "./read-replies.service";

/**
 * Read replies module: structured model replies, checked entry by entry.
 */
@Module({
  controllers: [],
  exports: [ReadRepliesService],
  imports: [],
  providers: [ReadRepliesService],
})
export class ReadRepliesModule {}
