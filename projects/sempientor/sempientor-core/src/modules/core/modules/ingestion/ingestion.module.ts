import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";
import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { IngestionService } from "./ingestion.service";

/**
 * Registers the ingestion service, which reads the lexicon through the
 * graph runs module.
 */
@Module({
  controllers: [],
  exports: [IngestionService],
  imports: [GraphRunsModule, SempientorDatabaseModule],
  providers: [IngestionService],
})
export class IngestionModule {}
