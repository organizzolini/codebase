import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { GraphRunsModule } from "../graph-runs/graph-runs.module";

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
