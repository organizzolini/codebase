import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { IngestionService } from "./ingestion.service";

/**
 * Registers the ingestion service over the sempientor database connection it
 * writes the lexicon through.
 */
@Module({
  controllers: [],
  exports: [IngestionService],
  imports: [SempientorDatabaseModule],
  providers: [IngestionService],
})
export class IngestionModule {}
