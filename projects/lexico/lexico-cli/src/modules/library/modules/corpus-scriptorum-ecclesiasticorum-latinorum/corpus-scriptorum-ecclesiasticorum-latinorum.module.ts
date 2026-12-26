import { Module } from "@nestjs/common";

import { IngestionRunModule } from "../../../ingestion-run/ingestion-run.module";
import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "./corpus-scriptorum-ecclesiasticorum-latinorum.command";

/**
 * TODO: Document the corpusScriptorumEcclesiasticorumLatinorum module.
 */
@Module({
  controllers: [],
  exports: [CorpusScriptorumEcclesiasticorumLatinorumCommand],
  imports: [LibrarySourcesModule, IngestionRunModule],
  providers: [CorpusScriptorumEcclesiasticorumLatinorumCommand],
})
export class CorpusScriptorumEcclesiasticorumLatinorumModule {}
