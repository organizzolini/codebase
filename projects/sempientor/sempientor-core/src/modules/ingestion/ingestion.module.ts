import { Module } from "@nestjs/common";

import { ResumableLinesModule } from "../resumable-lines/resumable-lines.module";

import { IngestionService } from "./ingestion.service";

/**
 * Registers the ingestion service over the sempientor database connection it
 * writes the lexicon through.
 */
@Module({
  controllers: [],
  exports: [IngestionService],
  imports: [ResumableLinesModule],
  providers: [IngestionService],
})
export class IngestionModule {}
