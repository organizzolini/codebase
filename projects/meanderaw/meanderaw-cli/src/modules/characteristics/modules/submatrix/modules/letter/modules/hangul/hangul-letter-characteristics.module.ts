import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../letter-utilities/letter-utilities.module";

import { KieukHangulLetterCharacteristicsService } from "./modules/hangul-kieuk-to-ya/kieuk-hangul-letter-characteristics.service";
import { PieupHangulLetterCharacteristicsService } from "./modules/hangul-kieuk-to-ya/pieup-hangul-letter-characteristics.service";
import { YaHangulLetterCharacteristicsService } from "./modules/hangul-kieuk-to-ya/ya-hangul-letter-characteristics.service";
import { YeoHangulLetterCharacteristicsService } from "./modules/hangul-yeo-to-yu/yeo-hangul-letter-characteristics.service";
import { YoHangulLetterCharacteristicsService } from "./modules/hangul-yeo-to-yu/yo-hangul-letter-characteristics.service";
import { YuHangulLetterCharacteristicsService } from "./modules/hangul-yeo-to-yu/yu-hangul-letter-characteristics.service";

/**
 * Provides and exports every hangul letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    KieukHangulLetterCharacteristicsService,
    PieupHangulLetterCharacteristicsService,
    YaHangulLetterCharacteristicsService,
    YeoHangulLetterCharacteristicsService,
    YoHangulLetterCharacteristicsService,
    YuHangulLetterCharacteristicsService,
  ],
  imports: [LetterUtilitiesModule],
  providers: [
    KieukHangulLetterCharacteristicsService,
    PieupHangulLetterCharacteristicsService,
    YaHangulLetterCharacteristicsService,
    YeoHangulLetterCharacteristicsService,
    YoHangulLetterCharacteristicsService,
    YuHangulLetterCharacteristicsService,
  ],
})
export class HangulLetterCharacteristicsModule {}
