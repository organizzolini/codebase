import { Module } from "@nestjs/common";

import { ResumableLinesModule } from "../../../resumable-lines/resumable-lines.module";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

/**
 * Registers the pronunciation backfill service, which reads the dictionary through the
 * resumable lines module.
 */
@Module({
  controllers: [],
  exports: [PronunciationBackfillService],
  imports: [ResumableLinesModule],
  providers: [PronunciationBackfillService],
})
export class PronunciationBackfillModule {}
