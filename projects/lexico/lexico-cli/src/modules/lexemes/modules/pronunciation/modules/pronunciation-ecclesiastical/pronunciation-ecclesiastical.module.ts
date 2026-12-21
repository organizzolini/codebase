import { Module } from "@nestjs/common";

import { PronunciationPhonemesModule } from "../pronunciation-phonemes/pronunciation-phonemes.module";

import { PronunciationEcclesiasticalService } from "./pronunciation-ecclesiastical.service";

/** Provides ecclesiastical Latin pronunciation. */
@Module({
  controllers: [],
  exports: [PronunciationEcclesiasticalService],
  imports: [PronunciationPhonemesModule],
  providers: [PronunciationEcclesiasticalService],
})
export class PronunciationEcclesiasticalModule {}
