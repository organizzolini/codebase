import { Module } from "@nestjs/common";

import { PronunciationClassicalService } from "./pronunciation-classical.service";

/** Provides classical Latin pronunciation. */
@Module({
  controllers: [],
  exports: [PronunciationClassicalService],
  imports: [],
  providers: [PronunciationClassicalService],
})
export class PronunciationClassicalModule {}
