import { Module } from "@nestjs/common";

import { PronunciationClassicalModule } from "../pronunciation-classical/pronunciation-classical.module";
import { PronunciationEcclesiasticalModule } from "../pronunciation-ecclesiastical/pronunciation-ecclesiastical.module";

import { PronunciationClassifierService } from "./pronunciation-classifier.service";

/** Provides the choice between classical and ecclesiastical pronunciation. */
@Module({
  controllers: [],
  exports: [PronunciationClassifierService],
  imports: [PronunciationClassicalModule, PronunciationEcclesiasticalModule],
  providers: [PronunciationClassifierService],
})
export class PronunciationClassifierModule {}
