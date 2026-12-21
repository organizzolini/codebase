import { Module } from "@nestjs/common";

import { PronunciationPhonemesService } from "./pronunciation-phonemes.service";

/** Provides the phonemes of Latin letters. */
@Module({
  controllers: [],
  exports: [PronunciationPhonemesService],
  imports: [],
  providers: [PronunciationPhonemesService],
})
export class PronunciationPhonemesModule {}
