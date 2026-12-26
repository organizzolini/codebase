import { Module } from "@nestjs/common";

import { ModelRepliesService } from "./model-replies.service";

/**
 * Model replies module: one structured exchange with a model, checked entry by entry.
 */
@Module({
  controllers: [],
  exports: [ModelRepliesService],
  imports: [],
  providers: [ModelRepliesService],
})
export class ModelRepliesModule {}
