import { Module } from "@nestjs/common";

import { TeiSourcesModule } from "../tei-sources/tei-sources.module";

import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "./corpus-scriptorum-ecclesiasticorum-latinorum.command";

/**
 * Downloads the CSEL texts.
 */
@Module({
  controllers: [],
  exports: [CorpusScriptorumEcclesiasticorumLatinorumCommand],
  imports: [TeiSourcesModule],
  providers: [CorpusScriptorumEcclesiasticorumLatinorumCommand],
})
export class CorpusScriptorumEcclesiasticorumLatinorumModule {}
