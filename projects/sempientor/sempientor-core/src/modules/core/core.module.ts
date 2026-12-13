import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { CoreService } from "./core.service";
import { IngestionModule } from "./modules/ingestion/ingestion.module";
import { MorphemizeModule } from "./modules/morphemize/morphemize.module";
import { PronunciationBackfillModule } from "./modules/pronunciation-backfill/pronunciation-backfill.module";
import { ResumableLinesModule } from "./modules/resumable-lines/resumable-lines.module";

/**
 * Wires up the sempientor logic over the shared database module and exposes
 * its entry services: ingestion, pronunciation backfill and morphemization today, surveys, assays, and renderers later.
 */
@Module({
  controllers: [],
  exports: [
    CoreService,
    IngestionModule,
    MorphemizeModule,
    PronunciationBackfillModule,
  ],
  imports: [
    SempientorDatabaseModule,
    IngestionModule,
    MorphemizeModule,
    PronunciationBackfillModule,
    ResumableLinesModule,
  ],
  providers: [CoreService],
})
export class CoreModule {}
