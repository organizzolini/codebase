import { Module } from "@nestjs/common";

import { ResumableLinesModule } from "../../../resumable-lines/resumable-lines.module";

import { MorphemizeEntriesModule } from "./modules/morphemize-entries/morphemize-entries.module";
import { MorphemizeService } from "./morphemize.service";

/**
 * Registers the morphemize service, which reads the lexicon through the
 * resumable lines module.
 */
@Module({
  controllers: [],
  exports: [MorphemizeService],
  imports: [ResumableLinesModule, MorphemizeEntriesModule],
  providers: [MorphemizeService],
})
export class MorphemizeModule {}
