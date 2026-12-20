import { Module } from "@nestjs/common";

import { FormsTransientWordsService } from "./forms-transient-words.service";

/**
 * Tracks transient words associated with Form entities during ingestion.
 */
@Module({
  controllers: [],
  exports: [FormsTransientWordsService],
  imports: [],
  providers: [FormsTransientWordsService],
})
export class FormsTransientWordsModule {}
