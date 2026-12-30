import { Module } from "@nestjs/common";

import { FileImportModule } from "../file-import/file-import.module";

import { IngestionService } from "./ingestion.service";

/**
 * Registers the ingestion service, which reads the lexicon through the
 * file import module.
 */
@Module({
  controllers: [],
  exports: [IngestionService],
  imports: [FileImportModule],
  providers: [IngestionService],
})
export class IngestionModule {}
