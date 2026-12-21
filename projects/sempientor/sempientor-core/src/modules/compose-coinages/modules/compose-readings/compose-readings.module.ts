import { Module } from "@nestjs/common";

import { ComposeReadingsService } from "./compose-readings.service";

/**
 * Registers the reading composition service, which applies induced affix senses
 * to root bases and arranges each reading's parts in word order.
 */
@Module({
  controllers: [],
  exports: [ComposeReadingsService],
  imports: [],
  providers: [ComposeReadingsService],
})
export class ComposeReadingsModule {}
