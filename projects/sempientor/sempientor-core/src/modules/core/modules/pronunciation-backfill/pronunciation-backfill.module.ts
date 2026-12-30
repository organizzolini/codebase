import { Module } from "@nestjs/common";

import { FileImportModule } from "../file-import/file-import.module";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

/**
 * Registers the pronunciation backfill service, which reads the dictionary through the
 * file import module.
 */
@Module({
  controllers: [],
  exports: [PronunciationBackfillService],
  imports: [FileImportModule],
  providers: [PronunciationBackfillService],
})
export class PronunciationBackfillModule {}
