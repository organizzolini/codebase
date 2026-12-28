import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { IngestionRunModule } from "../ingestion-run/ingestion-run.module";
import { IngestionOptionsModule } from "../lexico-ingestion/modules/ingestion-options/ingestion-options.module";
import { StoredTextModule } from "../stored-text/stored-text.module";

import { LibraryCommand } from "./library.command";
import { LIBRARY_PROVIDERS_TOKEN } from "./library.constants";
import { LibraryService } from "./library.service";
import { CorpusScriptorumEcclesiasticorumLatinorumLibraryService } from "./modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service";
import { EpigraphikDatenbankClaussSlabyLibraryService } from "./modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service";
import { LatinLibraryBuilderService } from "./modules/latin-library/latin-library-builder.service";
import { LatinLibraryProviderService } from "./modules/latin-library/latin-library-provider.service";
import { LibrarySourcesModule } from "./modules/library-sources/library-sources.module";
import { LibraryTextsModule } from "./modules/library-texts/library-texts.module";
import { OpenGreekAndLatinModule } from "./modules/open-greek-and-latin/open-greek-and-latin.module";
import { OpenGreekAndLatinService } from "./modules/open-greek-and-latin/open-greek-and-latin.service";
import { PerseusLibraryTextExtractionModule } from "./modules/perseus/modules/perseus-library-text-extraction/perseus-library-text-extraction.module";
import { PerseusLibraryService } from "./modules/perseus/perseus-library.service";
import { TeiSourcesModule } from "./modules/tei-sources/tei-sources.module";

import type { LibrarySourceProvider } from "./library.types";

/**
 * Scrape literature from various sources.
 */
@Module({
  controllers: [],
  exports: [LibraryCommand, LibraryService],
  imports: [
    IngestionOptionsModule,
    IngestionRunModule,
    LibrarySourcesModule,
    LibraryTextsModule,
    LoggerModule,
    OpenGreekAndLatinModule,
    PerseusLibraryTextExtractionModule,
    StoredTextModule,
    TeiSourcesModule,
  ],
  providers: [
    LibraryCommand,
    LibraryService,
    CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
    EpigraphikDatenbankClaussSlabyLibraryService,
    LatinLibraryBuilderService,
    LatinLibraryProviderService,
    PerseusLibraryService,
    {
      inject: [
        CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
        EpigraphikDatenbankClaussSlabyLibraryService,
        LatinLibraryProviderService,
        OpenGreekAndLatinService,
        PerseusLibraryService,
      ],
      provide: LIBRARY_PROVIDERS_TOKEN,
      useFactory: (
        corpusScriptorumEcclesiasticorumLatinorum: CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
        epigraphikDatenbankClaussSlaby: EpigraphikDatenbankClaussSlabyLibraryService,
        latinLibrary: LatinLibraryProviderService,
        openGreekAndLatin: OpenGreekAndLatinService,
        perseus: PerseusLibraryService,
      ): LibrarySourceProvider[] => {
        return [
          corpusScriptorumEcclesiasticorumLatinorum,
          epigraphikDatenbankClaussSlaby,
          latinLibrary,
          openGreekAndLatin,
          perseus,
        ];
      },
    },
  ],
})
export class LibraryModule {}
