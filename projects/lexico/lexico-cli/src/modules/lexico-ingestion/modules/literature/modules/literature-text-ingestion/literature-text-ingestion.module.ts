import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { IngestionRunModule } from "../../../../../ingestion-run/ingestion-run.module";
import { LibraryTextsModule } from "../../../../../library/modules/library-texts/library-texts.module";

import { LiteratureLibraryScanService } from "./literature-library-scan.service";
import { LiteratureTextIngestionService } from "./literature-text-ingestion.service";

/** Provides the scan of the library and the ingestion of its texts. */
@Module({
  controllers: [],
  exports: [LiteratureTextIngestionService, LiteratureLibraryScanService],
  imports: [IngestionRunModule, LibraryTextsModule, LoggerModule],
  providers: [LiteratureTextIngestionService, LiteratureLibraryScanService],
})
export class LiteratureTextIngestionModule {}
