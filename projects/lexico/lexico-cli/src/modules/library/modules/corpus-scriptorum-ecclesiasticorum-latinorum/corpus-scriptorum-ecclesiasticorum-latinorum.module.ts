import { Module } from "@nestjs/common";

import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "./corpus-scriptorum-ecclesiasticorum-latinorum.command";

/**
 * TODO: Document the corpusScriptorumEcclesiasticorumLatinorum module.
 */
@Module({
  controllers: [],
  exports: [CorpusScriptorumEcclesiasticorumLatinorumCommand],
  imports: [LibrarySourcesModule],
  providers: [CorpusScriptorumEcclesiasticorumLatinorumCommand],
})
export class CorpusScriptorumEcclesiasticorumLatinorumModule {}
