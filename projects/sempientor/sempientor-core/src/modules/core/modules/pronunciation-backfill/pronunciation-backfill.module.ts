import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { FileImportModule } from "../file-import/file-import.module";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

/**
 * Registers the pronunciation backfill service, which reads the dictionary through the
 * file import module.
 */
@Module({
  controllers: [],
  exports: [PronunciationBackfillService],
  imports: [FileImportModule, SempientorDatabaseModule],
  providers: [PronunciationBackfillService],
})
export class PronunciationBackfillModule {}
