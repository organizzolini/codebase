import { Module } from "@nestjs/common";

import { IngestionRunModule } from "../../../ingestion-run/ingestion-run.module";
import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { PerseusCommand } from "./perseus.command";

/**
 * TODO: Document the perseus module.
 */
@Module({
  controllers: [],
  exports: [PerseusCommand],
  imports: [LibrarySourcesModule, IngestionRunModule],
  providers: [PerseusCommand],
})
export class PerseusModule {}
