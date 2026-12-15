import { Module } from "@nestjs/common";

import { ResumableLinesModule } from "../../../resumable-lines/resumable-lines.module";

import { IngestionService } from "./ingestion.service";

/**
 * Registers the ingestion service, which reads the lexicon through the
 * resumable lines module.
 */
@Module({
  controllers: [],
  exports: [IngestionService],
  imports: [ResumableLinesModule],
  providers: [IngestionService],
})
export class IngestionModule {}
