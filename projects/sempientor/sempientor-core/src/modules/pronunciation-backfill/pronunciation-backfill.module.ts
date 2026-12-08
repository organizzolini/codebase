import { Module } from "@nestjs/common";

import { ResumableLinesModule } from "../resumable-lines/resumable-lines.module";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

/**
 * Registers the pronunciation backfill service over the sempientor database
 * connection it writes the missing pronunciations through.
 */
@Module({
  controllers: [],
  exports: [PronunciationBackfillService],
  imports: [ResumableLinesModule],
  providers: [PronunciationBackfillService],
})
export class PronunciationBackfillModule {}
