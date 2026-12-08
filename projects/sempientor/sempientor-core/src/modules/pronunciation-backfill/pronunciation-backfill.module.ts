import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

/**
 * Registers the pronunciation backfill service over the sempientor database
 * connection it writes the missing pronunciations through.
 */
@Module({
  controllers: [],
  exports: [PronunciationBackfillService],
  imports: [SempientorDatabaseModule],
  providers: [PronunciationBackfillService],
})
export class PronunciationBackfillModule {}
