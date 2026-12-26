import { Module } from "@nestjs/common";

import { IngestionRunModule } from "../../../ingestion-run/ingestion-run.module";
import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { EpigraphikDatenbankClaussSlabyCommand } from "./epigraphik-datenbank-clauss-slaby.command";

/**
 * TODO: Document the epigraphikDatenbankClaussSlaby module.
 */
@Module({
  controllers: [],
  exports: [EpigraphikDatenbankClaussSlabyCommand],
  imports: [LibrarySourcesModule, IngestionRunModule],
  providers: [EpigraphikDatenbankClaussSlabyCommand],
})
export class EpigraphikDatenbankClaussSlabyModule {}
