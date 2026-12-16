import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { GraphRunsModule } from "../graph-runs/graph-runs.module";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

/**
 * Registers the pronunciation backfill service, which reads the dictionary through the
 * graph runs module.
 */
@Module({
  controllers: [],
  exports: [PronunciationBackfillService],
  imports: [GraphRunsModule, SempientorDatabaseModule],
  providers: [PronunciationBackfillService],
})
export class PronunciationBackfillModule {}
