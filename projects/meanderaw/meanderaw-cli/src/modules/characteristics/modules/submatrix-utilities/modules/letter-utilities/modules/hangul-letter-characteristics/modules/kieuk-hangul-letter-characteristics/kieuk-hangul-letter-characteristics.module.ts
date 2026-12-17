import { Module } from "@nestjs/common";

import { HangulLetterCharacteristicsModule } from "../../hangul-letter-characteristics.module";

import { KieukHangulLetterCharacteristicsService } from "./kieuk-hangul-letter-characteristics.service";
import { PieupHangulLetterCharacteristicsService } from "./pieup-hangul-letter-characteristics.service";
import { YaHangulLetterCharacteristicsService } from "./ya-hangul-letter-characteristics.service";

/**
 * Provides and exports KieukHangulLetterCharacteristicsService, PieupHangulLetterCharacteristicsService, YaHangulLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    KieukHangulLetterCharacteristicsService,
    PieupHangulLetterCharacteristicsService,
    YaHangulLetterCharacteristicsService,
  ],
  imports: [HangulLetterCharacteristicsModule],
  providers: [
    KieukHangulLetterCharacteristicsService,
    PieupHangulLetterCharacteristicsService,
    YaHangulLetterCharacteristicsService,
  ],
})
export class KieukHangulLetterCharacteristicsModule {}
