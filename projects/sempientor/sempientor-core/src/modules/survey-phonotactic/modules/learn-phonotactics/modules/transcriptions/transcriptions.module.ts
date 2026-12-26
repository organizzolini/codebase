import { Module } from "@nestjs/common";

import { TranscriptionsService } from "./transcriptions.service";

/**
 * Transcriptions module: IPA parsed into syllables and events.
 */
@Module({
  controllers: [],
  exports: [TranscriptionsService],
  imports: [],
  providers: [TranscriptionsService],
})
export class TranscriptionsModule {}
