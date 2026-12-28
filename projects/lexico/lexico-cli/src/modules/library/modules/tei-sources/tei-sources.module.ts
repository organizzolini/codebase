import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { IngestionRunModule } from "../../../ingestion-run/ingestion-run.module";
import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { TeiSourcesService } from "./tei-sources.service";

/**
 * Downloads and loads the corpora kept as TEI files on GitHub.
 */
@Module({
  controllers: [],
  exports: [TeiSourcesService],
  imports: [IngestionRunModule, LibrarySourcesModule, LoggerModule],
  providers: [TeiSourcesService],
})
export class TeiSourcesModule {}
